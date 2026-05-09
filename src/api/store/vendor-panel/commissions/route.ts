import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../modules/vendor"
import VendorModuleService from "../../../../modules/vendor/service"
import { getVendorIdFromRequest } from "../../../middlewares/vendor-auth"

// GET /store/vendor-panel/commissions
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorId = getVendorIdFromRequest(req)
  if (!vendorId) return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })

  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)

  const commissions = await vendorService.listCommissions(
    { vendor_id: vendorId },
    { order: { created_at: "DESC" } }
  )

  const total = commissions.reduce((s, c) => s + Number(c.commission_amount), 0)
  const pending = commissions.filter((c) => c.status === "pending").reduce((s, c) => s + Number(c.commission_amount), 0)
  const paid = commissions.filter((c) => c.status === "paid").reduce((s, c) => s + Number(c.commission_amount), 0)

  res.json({
    commissions,
    summary: { total, pending, paid, count: commissions.length },
  })
}
