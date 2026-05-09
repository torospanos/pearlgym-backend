import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../modules/vendor"
import VendorModuleService from "../../../../modules/vendor/service"

// GET /store/vendors/:id - Satıcı detayı (herkese açık)
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const vendor = await vendorService.retrieveVendor(req.params.id)

  if (vendor.status !== "active") {
    return res.status(404).json({ message: "Satıcı bulunamadı" })
  }

  res.json({ vendor })
}
