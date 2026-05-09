import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../modules/vendor"
import VendorModuleService from "../../../modules/vendor/service"

// GET /admin/vendors - Tüm satıcıları listele
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const vendors = await vendorService.listVendors(
    {},
    { order: { created_at: "DESC" } }
  )
  res.json({ vendors })
}

// POST /admin/vendors - Yeni satıcı oluştur
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const body = req.body as any

  // handle'ı otomatik üret (isimden slug)
  if (!body.handle && body.name) {
    body.handle = body.name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
  }

  const vendor = await vendorService.createVendors(body)
  res.json({ vendor })
}
