import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../modules/vendor"
import VendorModuleService from "../../../../modules/vendor/service"
import { getVendorIdFromRequest } from "../../../middlewares/vendor-auth"

// GET /store/vendor-auth/me
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorId = getVendorIdFromRequest(req)
  if (!vendorId) return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })

  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const vendor = await vendorService.retrieveVendor(vendorId)

  res.json({
    vendor: {
      id: vendor.id,
      name: vendor.name,
      handle: vendor.handle,
      email: vendor.email,
      phone: vendor.phone,
      description: vendor.description,
      logo_url: vendor.logo_url,
      commission_rate: vendor.commission_rate,
      status: vendor.status,
    },
  })
}
