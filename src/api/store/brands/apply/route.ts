import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { BRAND_MODULE } from "../../../../modules/brand"
import BrandModuleService from "../../../../modules/brand/service"

// POST /store/brands/apply
// Marka başvuru formu (storefront'tan)
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const { name, email, phone, description, logo_url, website } = req.body as {
    name?: string
    email?: string
    phone?: string
    description?: string
    logo_url?: string
    website?: string
  }

  if (!name || !name.trim()) return res.status(400).json({ message: "Firma adı zorunlu" })
  if (!email || !email.trim()) return res.status(400).json({ message: "E-posta zorunlu" })

  const brandService: BrandModuleService = req.scope.resolve(BRAND_MODULE)

  const handle = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || `brand-${Date.now()}`

  // Aynı email/handle var mı?
  const existing = await brandService.listBrands({ email: email.trim().toLowerCase() })
  if (existing.length) {
    return res.status(400).json({ message: "Bu e-posta ile başvuru zaten mevcut" })
  }

  let finalHandle = handle
  let i = 1
  while ((await brandService.listBrands({ handle: finalHandle })).length) {
    finalHandle = `${handle}-${i++}`
  }

  try {
    const brand = await brandService.createBrands({
      name: name.trim(),
      handle: finalHandle,
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || null,
      description: description?.trim() || null,
      logo_url: logo_url?.trim() || null,
      website: website?.trim() || null,
      status: "pending",
    })

    res.json({
      brand: { id: brand.id, name: brand.name, handle: brand.handle, status: brand.status },
    })
  } catch (e: any) {
    res.status(400).json({ message: e.message })
  }
}
