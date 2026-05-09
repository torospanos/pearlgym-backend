import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VENDOR_MODULE } from "../../../../modules/vendor"
import VendorModuleService from "../../../../modules/vendor/service"
import { getVendorIdFromRequest } from "../../../middlewares/vendor-auth"
import { Modules } from "@medusajs/framework/utils"
import { IOrderModuleService } from "@medusajs/framework/types"

// GET /store/vendor-panel/orders
export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const vendorId = getVendorIdFromRequest(req)
  if (!vendorId) return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })

  const vendorService: VendorModuleService = req.scope.resolve(VENDOR_MODULE)
  const orderService: IOrderModuleService = req.scope.resolve(Modules.ORDER)

  // Komisyon kayıtlarından bu satıcıya ait order_id'leri bul
  const commissions = await vendorService.listCommissions(
    { vendor_id: vendorId },
    { select: ["order_id", "product_title", "item_total", "currency_code", "created_at"] }
  )

  if (!commissions.length) return res.json({ orders: [] })

  const orderIds = [...new Set(commissions.map((c) => c.order_id))]

  const orders = await orderService.listOrders(
    { id: orderIds },
    { select: ["id", "status", "currency_code", "created_at", "email"], relations: ["shipping_address"] }
  )

  // Her siparişe ait satıcı ürünlerini ekle
  const ordersWithItems = orders.map((order) => ({
    ...order,
    vendor_items: commissions.filter((c) => c.order_id === order.id),
  }))

  res.json({ orders: ordersWithItems })
}
