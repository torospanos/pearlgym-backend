import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../../modules/vendor"
import VendorModuleService from "../../../../../modules/vendor/service"
import { sendVendorApprovedEmail } from "../../../../../lib/email"

// POST /admin/vendors/:id/approve
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  await vendorService.updateVendors({ id: req.params.id, status: "active" })
  const vendor = await vendorService.retrieveVendor(req.params.id)

  try {
    await sendVendorApprovedEmail(vendor.email, vendor.name)
    console.log("Onay emaili gönderildi:", vendor.email)
  } catch (err) {
    console.error("Onay emaili gönderilemedi:", err)
  }

  res.json({ vendor })
}
