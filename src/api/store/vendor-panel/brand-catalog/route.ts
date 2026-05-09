import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getVendorIdFromRequest } from "../../../middlewares/vendor-auth"
import { BRAND_MODULE } from "../../../../modules/brand"
import BrandModuleService from "../../../../modules/brand/service"
import { VENDOR_MODULE } from "../../../../modules/vendor"
import VendorModuleService from "../../../../modules/vendor/service"
import { Modules } from "@medusajs/framework/utils"
import { IProductModuleService } from "@medusajs/framework/types"

// GET /store/vendor-panel/brand-catalog
// Vendor'ın satışa alabileceği onaylı marka ürünleri.
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorId = getVendorIdFromRequest(req)
  if (!vendorId) return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })

  const productService: IProductModuleService = req.scope.resolve(Modules.PRODUCT)
  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)

  const products = await productService.listProducts(
    {},
    {
      select: ["id", "title", "handle", "status", "thumbnail", "description", "metadata"],
      relations: ["variants"],
    }
  )

  const approved = products.filter(
    (p: any) => p.metadata?.is_brand_master && p.metadata?.approval_status === "approved"
  )

  // Vendor'ın zaten listelediği ürünleri işaretle
  const myItems = await vendorService.listVendorItems({ vendor_id: vendorId })
  const myProductIds = new Set(myItems.map((i: any) => i.product_id))

  const brandIds = Array.from(new Set(approved.map((p: any) => p.metadata?.brand_id).filter(Boolean))) as string[]
  const brands = brandIds.length ? await brandService.listBrands({ id: brandIds }) : []
  const brandMap = new Map(brands.map((b: any) => [b.id, b]))

  const enriched = approved.map((p: any) => ({
    id: p.id,
    title: p.title,
    handle: p.handle,
    thumbnail: p.thumbnail,
    description: p.description,
    variants_count: p.variants?.length || 0,
    brand: brandMap.get(p.metadata?.brand_id) ?? null,
    already_listed: myProductIds.has(p.id),
  }))

  res.json({ products: enriched })
}
