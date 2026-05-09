import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../modules/vendor"
import VendorModuleService from "../../../modules/vendor/service"

// GET /store/vendors - Aktif satıcıları listele (herkese açık)
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const vendors = await vendorService.listVendors(
    { status: "active" },
    { order: { name: "ASC" } }
  )
  res.json({ vendors })
}
