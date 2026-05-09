import { model } from "@medusajs/framework/utils"

const Vendor = model.define("vendor", {
  id: model.id().primaryKey(),
  name: model.text(),
  handle: model.text(),
  email: model.text(),
  phone: model.text().nullable(),
  description: model.text().nullable(),
  logo_url: model.text().nullable(),
  commission_rate: model.number().default(0),
  status: model.enum(["pending", "active", "rejected"]).default("pending"),
  password_hash: model.text().nullable(),
})

export default Vendor
