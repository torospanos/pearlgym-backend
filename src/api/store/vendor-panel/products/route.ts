import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../modules/vendor"
import VendorModuleService from "../../../../modules/vendor/service"
import { getVendorIdFromRequest } from "../../../middlewares/vendor-auth"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { IProductModuleService, ISalesChannelModuleService, IRegionModuleService } from "@medusajs/framework/types"
import { createProductsWorkflow } from "@medusajs/medusa/core-flows"

// GET /store/vendor-panel/products
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorId = getVendorIdFromRequest(req)
  if (!vendorId) return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })

  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const productService: IProductModuleService = req.scope.resolve(Modules.PRODUCT)

  const vendorItems = await vendorService.listVendorItems(
    { vendor_id: vendorId },
    { select: ["product_id"] }
  )

  if (!vendorItems.length) return res.json({ products: [] })

  const productIds = vendorItems.map((vi) => vi.product_id)
  const products = await productService.listProducts(
    { id: productIds },
    { select: ["id", "title", "handle", "status", "thumbnail", "metadata"], relations: ["variants"] }
  )

  res.json({ products })
}

// POST /store/vendor-panel/products
// Satıcının kendi ürününü onaya göndermesi
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorId = getVendorIdFromRequest(req)
  if (!vendorId) return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })

  const { title, description, thumbnail, price } = req.body as {
    title?: string
    description?: string
    thumbnail?: string
    price?: number
  }

  if (!title || !title.trim()) {
    return res.status(400).json({ message: "Ürün adı zorunlu" })
  }
  if (!price || price <= 0) {
    return res.status(400).json({ message: "Geçerli bir fiyat girmelisiniz" })
  }

  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const salesChannelService: ISalesChannelModuleService = req.scope.resolve(Modules.SALES_CHANNEL)
  const regionService: IRegionModuleService = req.scope.resolve(Modules.REGION)
  const remoteLink = req.scope.resolve(ContainerRegistrationKeys.REMOTE_LINK)

  // Satıcı aktif mi?
  const vendor = await vendorService.retrieveVendor(vendorId).catch(() => null)
  if (!vendor) return res.status(404).json({ message: "Satıcı bulunamadı" })
  if (vendor.status !== "active") {
    return res.status(403).json({ message: "Satıcı hesabınız aktif değil" })
  }

  // Default sales channel ve region currency
  const [salesChannels, regions] = await Promise.all([
    salesChannelService.listSalesChannels({}, { take: 1 }),
    regionService.listRegions({}, { take: 1 }),
  ])

  if (!salesChannels.length) {
    return res.status(500).json({ message: "Satış kanalı bulunamadı" })
  }
  if (!regions.length) {
    return res.status(500).json({ message: "Bölge bulunamadı" })
  }

  const currencyCode = regions[0].currency_code

  try {
    const { result } = await createProductsWorkflow(req.scope).run({
      input: {
        products: [
          {
            title: title.trim(),
            description: description?.trim() || undefined,
            thumbnail: thumbnail?.trim() || undefined,
            status: "draft",
            options: [{ title: "Default", values: ["Default"] }],
            variants: [
              {
                title: "Default",
                options: { Default: "Default" },
                prices: [{ amount: price, currency_code: currencyCode }],
                manage_inventory: false,
              },
            ],
            sales_channels: [{ id: salesChannels[0].id }],
            metadata: {
              approval_status: "pending",
              vendor_id: vendorId,
              submitted_at: new Date().toISOString(),
            },
          },
        ],
      },
    })

    const product = result[0]

    // vendor_item ilişkisi
    await vendorService.createVendorItems({
      vendor_id: vendorId,
      product_id: product.id,
    })

    // Medusa link tablosu (best-effort)
    try {
      await remoteLink.create({
        [VENDOR_MODULE]: { vendor_id: vendorId },
        [Modules.PRODUCT]: { product_id: product.id },
      })
    } catch (_) {}

    res.json({ product })
  } catch (e: any) {
    console.error("VENDOR PRODUCT CREATE ERROR:", e)
    res.status(400).json({ message: e.message })
  }
}
