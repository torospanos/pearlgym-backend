import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BRAND_MODULE } from "../../../../modules/brand"
import BrandModuleService from "../../../../modules/brand/service"
import { getBrandIdFromRequest } from "../../../middlewares/brand-auth"

// GET /store/brand-auth/me
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const brandId = getBrandIdFromRequest(req)
  if (!brandId) return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })

  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
  const brand = await brandService.retrieveBrand(brandId).catch(() => null)
  if (!brand) return res.status(404).json({ message: "Firma bulunamadı" })

  res.json({
    brand: {
      id: brand.id,
      name: brand.name,
      handle: brand.handle,
      email: brand.email,
      logo_url: brand.logo_url,
      description: brand.description,
      website: brand.website,
    },
  })
}
