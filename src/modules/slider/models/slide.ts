import { model } from "@medusajs/framework/utils"

const Slide = model.define("slide", {
  id: model.id().primaryKey(),
  title: model.text(),
  subtitle: model.text().nullable(),
  cta_text: model.text().nullable(),
  cta_href: model.text().nullable(),
  bg_from: model.text().nullable(),
  bg_to: model.text().nullable(),
  sort_order: model.number().default(0),
  is_active: model.boolean().default(true),
})

export default Slide
