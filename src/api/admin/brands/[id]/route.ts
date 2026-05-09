import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BRAND_MODULE } from "../../../../modules/brand"
import BrandModuleService from "../../../../modules/brand/service"

// GET /admin/brands/:id
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
  const brand = await brandService.retrieveBrand(req.params.id).catch(() => null)
  if (!brand) return res.status(404).json({ message: "Firma bulunamadı" })
  res.json({ brand })
}

// PUT /admin/brands/:id
export const PUT = async (req: MedusaRequest, res: MedusaResponse) => {
  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
  const { name, email, phone, description, logo_url, website, status } = req.body as any

  try {
    const brand = await brandService.updateBrands({
      id: req.params.id,
      name,
      email: email?.toLowerCase(),
      phone,
      description,
      logo_url,
      website,
      status,
    })
    res.json({ brand })
  } catch (e: any) {
    res.status(400).json({ message: e.message })
  }
}

// DELETE /admin/brands/:id
export const DELETE = async (req: MedusaRequest, res: MedusaResponse) => {
  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
  try {
    await brandService.deleteBrands(req.params.id)
    res.json({ success: true })
  } catch (e: any) {
    res.status(400).json({ message: e.message })
  }
}
