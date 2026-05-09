import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../../modules/vendor"
import VendorModuleService from "../../../../../modules/vendor/service"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { IProductModuleService } from "@medusajs/framework/types"

// GET /admin/vendors/:id/products - Satıcının ürünlerini listele
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
    const productService: IProductModuleService = req.scope.resolve(Modules.PRODUCT)

    // vendor_product tablosundan bu satıcıya ait product_id'leri al
    const vendorItems = await vendorService.listVendorItems(
      { vendor_id: req.params.id },
      { select: ["product_id"] }
    )

    if (!vendorItems.length) {
      return res.json({ products: [] })
    }

    const productIds = vendorItems.map((vp) => vp.product_id)

    // Ürün detaylarını çek
    const products = await productService.listProducts(
      { id: productIds },
      { select: ["id", "title", "status", "handle"] }
    )

    res.json({ products })
  } catch (e: any) {
    console.error("GET PRODUCTS ERROR:", e.message)
    res.status(500).json({ message: e.message })
  }
}

// POST /admin/vendors/:id/products - Ürünü satıcıya ata
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const { product_id } = req.body as { product_id: string }
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const remoteLink = req.scope.resolve(ContainerRegistrationKeys.REMOTE_LINK)

  try {
    // Zaten atanmış mı kontrol et
    const existing = await vendorService.listVendorItems({
      vendor_id: req.params.id,
      product_id,
    })

    if (existing.length > 0) {
      return res.status(400).json({ message: "Bu ürün bu satıcıya zaten atanmış" })
    }

    // vendor_product tablosuna kaydet
    await vendorService.createVendorItems({
      vendor_id: req.params.id,
      product_id,
    })

    // Medusa link tablosuna da kaydet (hata olsa bile devam et)
    try {
      await remoteLink.create({
        [VENDOR_MODULE]: { vendor_id: req.params.id },
        [Modules.PRODUCT]: { product_id },
      })
    } catch (_) {}

    res.json({ success: true })
  } catch (e: any) {
    res.status(400).json({ message: e.message })
  }
}

// DELETE /admin/vendors/:id/products - Ürün atamasını kaldır
export const DELETE = async (req: MedusaRequest, res: MedusaResponse) => {
  const { product_id } = req.body as { product_id: string }
  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const remoteLink = req.scope.resolve(ContainerRegistrationKeys.REMOTE_LINK)

  try {
    // vendor_product tablosundan sil
    const records = await vendorService.listVendorItems({
      vendor_id: req.params.id,
      product_id,
    })
    if (records.length) {
      await vendorService.deleteVendorItems(records.map((r) => r.id))
    }

    // Medusa link tablosundan da kaldır (hata olsa devam et)
    try {
      await remoteLink.dismiss({
        [VENDOR_MODULE]: { vendor_id: req.params.id },
        [Modules.PRODUCT]: { product_id },
      })
    } catch (_) {}

    res.json({ success: true })
  } catch (e: any) {
    res.status(400).json({ message: e.message })
  }
}
