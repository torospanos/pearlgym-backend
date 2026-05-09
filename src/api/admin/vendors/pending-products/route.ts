import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../modules/vendor"
import VendorModuleService from "../../../../modules/vendor/service"
import { Modules } from "@medusajs/framework/utils"
import { IProductModuleService } from "@medusajs/framework/types"

// GET /admin/vendors/pending-products
// Onay bekleyen tüm vendor ürünleri (vendor bilgisi ile)
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
    const productService: IProductModuleService = req.scope.resolve(Modules.PRODUCT)

    // Tüm vendor_item ilişkilerini çek
    const vendorItems = await vendorService.listVendorItems({})
    if (!vendorItems.length) return res.json({ products: [] })

    const productIds = vendorItems.map((vi) => vi.product_id)

    // Pending durumundaki ürünleri çek
    const products = await productService.listProducts(
      { id: productIds },
      { select: ["id", "title", "handle", "status", "thumbnail", "description", "metadata", "created_at"], relations: ["variants"] }
    )

    const pending = products.filter(
      (p: any) => p.metadata?.approval_status === "pending"
    )

    if (!pending.length) return res.json({ products: [] })

    // Vendor bilgilerini ekle
    const vendorIdsForPending = pending
      .map((p: any) => p.metadata?.vendor_id)
      .filter(Boolean) as string[]

    const vendors = vendorIdsForPending.length
      ? await vendorService.listVendors({ id: vendorIdsForPending })
      : []

    const vendorMap = new Map(vendors.map((v: any) => [v.id, v]))

    const enriched = pending.map((p: any) => ({
      ...p,
      vendor: vendorMap.get(p.metadata?.vendor_id) ?? null,
    }))

    res.json({ products: enriched })
  } catch (e: any) {
    console.error("PENDING PRODUCTS ERROR:", e.message)
    res.status(500).json({ message: e.message })
  }
}
