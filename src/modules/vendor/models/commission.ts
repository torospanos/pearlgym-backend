import { model } from "@medusajs/framework/utils"

const Commission = model.define("commission", {
  id: model.id().primaryKey(),
  vendor_id: model.text(),
  order_id: model.text(),
  product_id: model.text(),
  product_title: model.text(),
  item_total: model.number(),
  commission_rate: model.number(),
  commission_amount: model.number(),
  currency_code: model.text(),
  status: model.enum(["pending", "paid"]).default("pending"),
})

export default Commission
