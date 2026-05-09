import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../modules/vendor"
import VendorModuleService from "../../../modules/vendor/service"

// GET /admin/commissions?vendor_id=&status=&order_id=
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)

  const filters: Record<string, any> = {}
  if (req.query.vendor_id) filters.vendor_id = req.query.vendor_id
  if (req.query.status) filters.status = req.query.status
  if (req.query.order_id) filters.order_id = req.query.order_id

  const commissions = await vendorService.listCommissions(filters, {
    order: { created_at: "DESC" },
  })

  // Satıcı adlarını ekle
  const vendors = await vendorService.listVendors({}, { select: ["id", "name"] })
  const vendorMap = new Map(vendors.map((v) => [v.id, v.name]))

  const enriched = commissions.map((c) => ({
    ...c,
    vendor_name: vendorMap.get(c.vendor_id) ?? c.vendor_id,
  }))

  // Özet istatistikler
  const totalCommission = enriched.reduce((sum, c) => sum + Number(c.commission_amount), 0)
  const pendingCommission = enriched
    .filter((c) => c.status === "pending")
    .reduce((sum, c) => sum + Number(c.commission_amount), 0)
  const paidCommission = enriched
    .filter((c) => c.status === "paid")
    .reduce((sum, c) => sum + Number(c.commission_amount), 0)

  res.json({
    commissions: enriched,
    summary: {
      total: totalCommission,
      pending: pendingCommission,
      paid: paidCommission,
      count: enriched.length,
    },
  })
}
