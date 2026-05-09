import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BRAND_MODULE } from "../../../../../modules/brand"
import BrandModuleService from "../../../../../modules/brand/service"

// POST /admin/brands/:id/reject
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
  try {
    const brand = await brandService.updateBrands({ id: req.params.id, status: "rejected" })
    res.json({ brand })
  } catch (e: any) {
    res.status(400).json({ message: e.message })
  }
}
