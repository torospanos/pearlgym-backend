import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../modules/vendor"
import VendorModuleService from "../../../../modules/vendor/service"

// GET /admin/vendors/:id
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const vendor = await vendorService.retrieveVendor(req.params.id)
  res.json({ vendor })
}

// PUT /admin/vendors/:id
export const PUT = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const vendor = await vendorService.updateVendors({
    id: req.params.id,
    ...(req.body as any),
  })
  res.json({ vendor })
}

// DELETE /admin/vendors/:id
export const DELETE = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  await vendorService.deleteVendors(req.params.id)
  res.json({ deleted: true, id: req.params.id })
}
