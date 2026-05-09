import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../../modules/vendor"
import VendorModuleService from "../../../../../modules/vendor/service"
import { Modules } from "@medusajs/framework/utils"
import { IProductModuleService } from "@medusajs/framework/types"

// GET /store/vendors/:id/products - Satıcının ürünlerini listele (herkese açık)
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
    const productService: IProductModuleService = req.scope.resolve(Modules.PRODUCT)

    // Önce satıcının aktif olduğunu kontrol et
    const vendor = await vendorService.retrieveVendor(req.params.id)
    if (vendor.status !== "active") {
      return res.status(404).json({ message: "Satıcı bulunamadı" })
    }

    // vendor_item tablosundan product_id'leri al
    const vendorItems = await vendorService.listVendorItems(
      { vendor_id: req.params.id },
      { select: ["product_id"] }
    )

    if (!vendorItems.length) {
      return res.json({ products: [] })
    }

    const productIds = vendorItems.map((vi) => vi.product_id)

    // Sadece yayınlanmış ürünleri getir
    const products = await productService.listProducts(
      { id: productIds, status: ["published"] },
      { select: ["id", "title", "handle", "thumbnail", "status"] }
    )

    res.json({ products })
  } catch (e: any) {
    console.error("STORE VENDOR PRODUCTS ERROR:", e.message)
    res.status(500).json({ message: e.message })
  }
}
