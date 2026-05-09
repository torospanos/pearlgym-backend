import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BRAND_MODULE } from "../../../modules/brand"
import BrandModuleService from "../../../modules/brand/service"

// GET /admin/brands
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)
  const brands = await brandService.listBrands(
    {},
    { order: { created_at: "DESC" } as any }
  )
  res.json({ brands })
}

// POST /admin/brands
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const { name, email, phone, description, logo_url, website, status } = req.body as any

  if (!name || !email) return res.status(400).json({ message: "Ad ve e-posta zorunlu" })

  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)

  const handle = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || `brand-${Date.now()}`

  let finalHandle = handle
  let i = 1
  while ((await brandService.listBrands({ handle: finalHandle })).length) {
    finalHandle = `${handle}-${i++}`
  }

  try {
    const brand = await brandService.createBrands({
      name,
      handle: finalHandle,
      email: email.toLowerCase(),
      phone: phone || null,
      description: description || null,
      logo_url: logo_url || null,
      website: website || null,
      status: status || "active",
    })
    res.json({ brand })
  } catch (e: any) {
    res.status(400).json({ message: e.message })
  }
}
