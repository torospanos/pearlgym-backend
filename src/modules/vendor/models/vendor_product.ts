import { model } from "@medusajs/framework/utils"

const VendorItem = model.define("vendor_item", {
  id: model.id().primaryKey(),
  vendor_id: model.text(),
  product_id: model.text(),
})

export default VendorItem
