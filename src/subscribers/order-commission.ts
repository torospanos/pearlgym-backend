import { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { VENDOR_MODULE } from "../modules/vendor"
import VendorModuleService from "../modules/vendor/service"
import { Modules } from "@medusajs/framework/utils"
import { IOrderModuleService, IProductModuleService } from "@medusajs/framework/types"

export default async function orderCommissionSubscriber({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const orderId = data.id

  const vendorService: VendorModuleService = container.resolve(VENDOR_MODULE)
  const orderService: IOrderModuleService = container.resolve(Modules.ORDER)
  const productService: IProductModuleService = container.resolve(Modules.PRODUCT)

  try {
    // Siparişi detaylarıyla çek
    const order = await orderService.retrieveOrder(orderId, {
      relations: ["items"],
    })

    if (!order.items?.length) return

    // Tüm aktif satıcıları ve ürünlerini bir kez çek
    const vendors = await vendorService.listVendors({ status: "active" })
    const vendorItems = await vendorService.listVendorItems(
      {},
      { select: ["vendor_id", "product_id"] }
    )

    // product_id → vendor_id map
    const productVendorMap = new Map<string, string>()
    for (const vi of vendorItems) {
      productVendorMap.set(vi.product_id, vi.vendor_id)
    }

    // vendor_id → commission_rate map
    const vendorRateMap = new Map<string, number>()
    for (const v of vendors) {
      vendorRateMap.set(v.id, Number(v.commission_rate))
    }

    const currencyCode = order.currency_code

    // Her sipariş kalemi için komisyon kaydı oluştur
    for (const item of order.items) {
      const productId = item.product_id
      if (!productId) continue

      const vendorId = productVendorMap.get(productId)
      if (!vendorId) continue

      const commissionRate = vendorRateMap.get(vendorId) ?? 0
      const itemTotal = Number(item.unit_price) * item.quantity
      const commissionAmount = (itemTotal * commissionRate) / 100

      // Aynı sipariş+ürün için tekrar kayıt oluşturma
      const existing = await vendorService.listCommissions({
        order_id: orderId,
        product_id: productId,
        vendor_id: vendorId,
      })
      if (existing.length > 0) continue

      await vendorService.createCommissions({
        vendor_id: vendorId,
        order_id: orderId,
        product_id: productId,
        product_title: item.title ?? "",
        item_total: itemTotal,
        commission_rate: commissionRate,
        commission_amount: commissionAmount,
        currency_code: currencyCode,
        status: "pending",
      })
    }

    console.log(`[Commission] Order ${orderId} için komisyon kayıtları oluşturuldu`)
  } catch (e: any) {
    console.error(`[Commission] Hata (order: ${orderId}):`, e.message)
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
