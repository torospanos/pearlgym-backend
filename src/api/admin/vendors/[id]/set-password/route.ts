import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../../modules/vendor"
import VendorModuleService from "../../../../../modules/vendor/service"
import bcrypt from "bcryptjs"

// POST /admin/vendors/:id/set-password
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const { password } = req.body as { password: string }

  if (!password || password.length < 6) {
    return res.status(400).json({ message: "Şifre en az 6 karakter olmalıdır" })
  }

  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const password_hash = await bcrypt.hash(password, 10)

  await vendorService.updateVendors({ id: req.params.id, password_hash })

  res.json({ success: true, message: "Şifre başarıyla belirlendi" })
}
