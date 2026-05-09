import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../modules/vendor"
import VendorModuleService from "../../../../modules/vendor/service"

// POST /store/vendors/apply - Satıcı başvurusu
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const { name, email, phone, description, logo_url } = req.body as any

  if (!name || !email) {
    return res.status(400).json({ message: "Ad ve e-posta zorunludur" })
  }

  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)

  // Aynı e-posta ile zaten başvuru var mı?
  const existing = await vendorService.listVendors({ email })
  if (existing.length > 0) {
    return res.status(400).json({ message: "Bu e-posta adresiyle zaten bir başvuru mevcut" })
  }

  // handle oluştur
  const handle = name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 50)

  // Benzersiz handle garantisi
  const existingHandle = await vendorService.listVendors({ handle })
  const finalHandle = existingHandle.length > 0 ? `${handle}-${Date.now()}` : handle

  const vendor = await vendorService.createVendors({
    name,
    email,
    phone: phone || null,
    description: description || null,
    logo_url: logo_url || null,
    handle: finalHandle,
    status: "pending",
    commission_rate: 0,
  })

  res.status(201).json({ vendor, message: "Başvurunuz alındı. İnceleme sonrası size ulaşacağız." })
}
