import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getBrandIdFromRequest } from "../../../middlewares/brand-auth"
import { BRAND_MODULE } from "../../../../modules/brand"
import BrandModuleService from "../../../../modules/brand/service"
import { Modules } from "@medusajs/framework/utils"
import { IProductModuleService, ISalesChannelModuleService } from "@medusajs/framework/types"
import { createProductsWorkflow } from "@medusajs/medusa/core-flows"

// GET /store/brand-panel/products
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const brandId = getBrandIdFromRequest(req)
  if (!brandId) return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })

  const productService: IProductModuleService = req.scope.resolve(Modules.PRODUCT)

  const products = await productService.listProducts(
    {},
    {
      select: ["id", "title", "handle", "status", "thumbnail", "description", "metadata", "created_at"],
      relations: ["variants", "options", "images"],
    }
  )

  // metadata.brand_id eşleşenler
  const mine = products.filter((p: any) => p.metadata?.brand_id === brandId)

  res.json({ products: mine })
}

// POST /store/brand-panel/products
// Marka, ürünü tüm detaylarıyla oluşturur. Fiyat YOK.
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const brandId = getBrandIdFromRequest(req)
  if (!brandId) return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })

  const body = req.body as {
    title?: string
    subtitle?: string
    description?: string
    handle?: string
    thumbnail?: string
    images?: string[]
    weight?: number
    length?: number
    height?: number
    width?: number
    material?: string
    origin_country?: string
    hs_code?: string
    mid_code?: string
    options?: { title: string; values: string[] }[]
    variants?: {
      title: string
      sku?: string
      barcode?: string
      ean?: string
      upc?: string
      options: Record<string, string>
      weight?: number
    }[]
    tags?: string[]
  }

  const { title, description, thumbnail, options, variants, images } = body

  if (!title || !title.trim()) return res.status(400).json({ message: "Ürün adı zorunlu" })
  if (!description || !description.trim()) return res.status(400).json({ message: "Açıklama zorunlu" })

  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
  const salesChannelService: ISalesChannelModuleService = req.scope.resolve(Modules.SALES_CHANNEL)

  const brand = await brandService.retrieveBrand(brandId).catch(() => null)
  if (!brand) return res.status(404).json({ message: "Firma bulunamadı" })
  if (brand.status !== "active") {
    return res.status(403).json({ message: "Firma hesabınız aktif değil" })
  }

  const salesChannels = await salesChannelService.listSalesChannels({}, { take: 1 })
  if (!salesChannels.length) return res.status(500).json({ message: "Satış kanalı bulunamadı" })

  // Default option/variant
  const finalOptions = options?.length
    ? options
    : [{ title: "Default", values: ["Default"] }]
  const finalVariants = variants?.length
    ? variants
    : [{ title: "Default", options: { Default: "Default" } }]

  try {
    const { result } = await createProductsWorkflow(req.scope).run({
      input: {
        products: [
          {
            title: title.trim(),
            subtitle: body.subtitle?.trim() || undefined,
            description: description.trim(),
            handle: body.handle?.trim() || undefined,
            thumbnail: thumbnail?.trim() || undefined,
            images: images?.length ? images.map((url) => ({ url })) : undefined,
            status: "draft",
            weight: body.weight,
            length: body.length,
            height: body.height,
            width: body.width,
            material: body.material?.trim() || undefined,
            origin_country: body.origin_country?.trim() || undefined,
            hs_code: body.hs_code?.trim() || undefined,
            mid_code: body.mid_code?.trim() || undefined,
            options: finalOptions,
            variants: finalVariants.map((v) => ({
              title: v.title,
              sku: v.sku?.trim() || undefined,
              barcode: v.barcode?.trim() || undefined,
              ean: v.ean?.trim() || undefined,
              upc: v.upc?.trim() || undefined,
              weight: v.weight,
              options: v.options,
              prices: [], // FİYAT YOK — vendor ekleyecek
              manage_inventory: false,
            })),
            sales_channels: [{ id: salesChannels[0].id }],
            metadata: {
              approval_status: "pending",
              brand_id: brandId,
              brand_name: brand.name,
              is_brand_master: true,
              submitted_at: new Date().toISOString(),
            },
          },
        ],
      },
    })

    res.json({ product: result[0] })
  } catch (e: any) {
    console.error("BRAND PRODUCT CREATE ERROR:", e)
    res.status(400).json({ message: e.message })
  }
}
