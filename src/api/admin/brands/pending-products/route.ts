import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BRAND_MODULE } from "../../../../modules/brand"
import BrandModuleService from "../../../../modules/brand/service"
import { Modules } from "@medusajs/framework/utils"
import { IProductModuleService } from "@medusajs/framework/types"

// GET /admin/brands/pending-products
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
    const productService: IProductModuleService = req.scope.resolve(Modules.PRODUCT)

    const products = await productService.listProducts(
      {},
      {
        select: ["id", "title", "handle", "status", "thumbnail", "description", "metadata", "created_at"],
        relations: ["variants", "options", "images"],
      }
    )

    const pending = products.filter(
      (p: any) => p.metadata?.is_brand_master && p.metadata?.approval_status === "pending"
    )

    if (!pending.length) return res.json({ products: [] })

    const brandIds = Array.from(new Set(pending.map((p: any) => p.metadata?.brand_id).filter(Boolean))) as string[]
    const brands = brandIds.length ? await brandService.listBrands({ id: brandIds }) : []
    const brandMap = new Map(brands.map((b: any) => [b.id, b]))

    const enriched = pending.map((p: any) => ({
      ...p,
      brand: brandMap.get(p.metadata?.brand_id) ?? null,
    }))

    res.json({ products: enriched })
  } catch (e: any) {
    console.error("BRAND PENDING PRODUCTS ERROR:", e.message)
    res.status(500).json({ message: e.message })
  }
}
