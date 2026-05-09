import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../modules/vendor"
import VendorModuleService from "../../../../modules/vendor/service"
import { signVendorToken } from "../../../middlewares/vendor-auth"
import bcrypt from "bcryptjs"

// POST /store/vendor-auth/login
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const { email, password } = req.body as { email: string; password: string }

  if (!email || !password) {
    return res.status(400).json({ message: "E-posta ve şifre gereklidir" })
  }

  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const vendors = await vendorService.listVendors({ email })

  if (!vendors.length) {
    return res.status(401).json({ message: "E-posta veya şifre hatalı" })
  }

  const vendor = vendors[0]

  if (vendor.status !== "active") {
    return res.status(403).json({ message: "Hesabınız henüz onaylanmadı" })
  }

  if (!vendor.password_hash) {
    return res.status(401).json({ message: "Şifre belirlenmemiş. Lütfen yönetici ile iletişime geçin." })
  }

  const valid = await bcrypt.compare(password, vendor.password_hash)
  if (!valid) {
    return res.status(401).json({ message: "E-posta veya şifre hatalı" })
  }

  const token = signVendorToken(vendor.id)

  res.json({
    token,
    vendor: {
      id: vendor.id,
      name: vendor.name,
      handle: vendor.handle,
      email: vendor.email,
      logo_url: vendor.logo_url,
    },
  })
}
