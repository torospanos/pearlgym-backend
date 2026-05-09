import { defineLink } from "@medusajs/framework/utils"
import VendorModule from "../modules/vendor"
import OrderModule from "@medusajs/medusa/order"

export default defineLink(
  VendorModule.linkable.vendor,
  OrderModule.linkable.order
)
