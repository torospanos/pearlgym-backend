import { model } from "@medusajs/framework/utils"

const ContentBlock = model.define("content_block", {
  id: model.id().primaryKey(),
  type: model.text(),
  data: model.json(),
  sort_order: model.number().default(0),
  is_active: model.boolean().default(true),
})

export default ContentBlock
