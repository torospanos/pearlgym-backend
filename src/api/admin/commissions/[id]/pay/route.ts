import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../../modules/vendor"
import VendorModuleService from "../../../../../modules/vendor/service"

// POST /admin/commissions/:id/pay - Komisyonu ödendi olarak işaretle
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const commission = await vendorService.updateCommissions({
    id: req.params.id,
    status: "paid",
  })
  res.json({ commission })
}
