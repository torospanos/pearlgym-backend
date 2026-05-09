import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BRAND_MODULE } from "../../../../modules/brand"
import BrandModuleService from "../../../../modules/brand/service"
import { signBrandToken } from "../../../middlewares/brand-auth"
import bcrypt from "bcryptjs"

// POST /store/brand-auth/login
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const { email, password } = req.body as { email: string; password: string }

  if (!email || !password) {
    return res.status(400).json({ message: "E-posta ve şifre gereklidir" })
  }

  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
  const brands = await brandService.listBrands({ email: email.trim().toLowerCase() })

  if (!brands.length) return res.status(401).json({ message: "E-posta veya şifre hatalı" })

  const brand = brands[0]

  if (brand.status !== "active") {
    return res.status(403).json({ message: "Hesabınız henüz onaylanmadı" })
  }
  if (!brand.password_hash) {
    return res.status(401).json({ message: "Şifre belirlenmemiş. Lütfen yönetici ile iletişime geçin." })
  }

  const valid = await bcrypt.compare(password, brand.password_hash)
  if (!valid) return res.status(401).json({ message: "E-posta veya şifre hatalı" })

  const token = signBrandToken(brand.id)

  res.json({
    token,
    brand: {
      id: brand.id,
      name: brand.name,
      handle: brand.handle,
      email: brand.email,
      logo_url: brand.logo_url,
    },
  })
}
