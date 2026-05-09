import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getVendorIdFromRequest } from "../../../../../middlewares/vendor-auth"
import { VENDOR_MODULE } from "../../../../../../modules/vendor"
import VendorModuleService from "../../../../../../modules/vendor/service"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { IProductModuleService, IRegionModuleService } from "@medusajs/framework/types"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

// POST /store/vendor-panel/brand-catalog/:productId/list
// Vendor, onaylı bir marka ürününü kendi mağazasına ekler ve fiyat verir.
// MVP: Marka ürünü tek vendor'a aittir (claim modeli). Fiyatı set eden vendor satıcı olur.
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorId = getVendorIdFromRequest(req)
  if (!vendorId) return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })

  const { price } = req.body as { price?: number }
  if (!price || price <= 0) return res.status(400).json({ message: "Geçerli bir fiyat girin" })

  const productId = req.params.productId
  const productService: IProductModuleService = req.scope.resolve(Modules.PRODUCT)
  const regionService: IRegionModuleService = req.scope.resolve(Modules.REGION)
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const remoteLink = req.scope.resolve(ContainerRegistrationKeys.REMOTE_LINK)

  const product = await productService.retrieveProduct(productId, { relations: ["variants"] }).catch(() => null)
  if (!product) return res.status(404).json({ message: "Ürün bulunamadı" })

  const meta: any = product.metadata || {}
  if (!meta.is_brand_master) return res.status(400).json({ message: "Bu ürün marka ürünü değil" })
  if (meta.approval_status !== "approved") return res.status(400).json({ message: "Ürün henüz onaylanmadı" })

  // Daha önce başka vendor claim etmiş mi?
  const existingItems = await vendorService.listVendorItems({ product_id: productId })
  const claimedByOther = existingItems.find((i: any) => i.vendor_id !== vendorId)
  if (claimedByOther) {
    return res.status(409).json({ message: "Bu ürün başka bir satıcı tarafından alındı" })
  }
  const alreadyMine = existingItems.find((i: any) => i.vendor_id === vendorId)

  const regions = await regionService.listRegions({}, { take: 1 })
  if (!regions.length) return res.status(500).json({ message: "Bölge bulunamadı" })
  const currencyCode = regions[0].currency_code

  try {
    // Tüm varyantlara aynı fiyatı uygula (MVP)
    await updateProductsWorkflow(req.scope).run({
      input: {
        selector: { id: productId },
        update: {
          status: "published",
          metadata: {
            ...meta,
            vendor_id: vendorId,
            listed_at: new Date().toISOString(),
          },
          variants: product.variants?.map((v: any) => ({
            id: v.id,
            prices: [{ amount: price, currency_code: currencyCode }],
          })),
        },
      },
    })

    if (!alreadyMine) {
      await vendorService.createVendorItems({ vendor_id: vendorId, product_id: productId })
      try {
        await remoteLink.create({
          [VENDOR_MODULE]: { vendor_id: vendorId },
          [Modules.PRODUCT]: { product_id: productId },
        })
      } catch (_) {}
    }

    res.json({ success: true })
  } catch (e: any) {
    console.error("BRAND LIST ERROR:", e)
    res.status(400).json({ message: e.message })
  }
}
