import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BRAND_MODULE } from "../../../../../modules/brand"
import BrandModuleService from "../../../../../modules/brand/service"
import bcrypt from "bcryptjs"

// POST /admin/brands/:id/set-password
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const { password } = req.body as { password: string }
  if (!password || password.length < 6) {
    return res.status(400).json({ message: "Şifre en az 6 karakter olmalı" })
  }

  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
  const password_hash = await bcrypt.hash(password, 10)

  try {
    await brandService.updateBrands({ id: req.params.id, password_hash })
    res.json({ success: true })
  } catch (e: any) {
    res.status(400).json({ message: e.message })
  }
}
