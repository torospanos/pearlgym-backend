import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../../modules/vendor"
import VendorModuleService from "../../../../../modules/vendor/service"
import { sendVendorRejectedEmail } from "../../../../../lib/email"

// POST /admin/vendors/:id/reject
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  await vendorService.updateVendors({ id: req.params.id, status: "rejected" })
  const vendor = await vendorService.retrieveVendor(req.params.id)

  try {
    await sendVendorRejectedEmail(vendor.email, vendor.name)
    console.log("Red emaili gönderildi:", vendor.email)
  } catch (err) {
    console.error("Red emaili gönderilemedi:", err)
  }

  res.json({ vendor })
}
