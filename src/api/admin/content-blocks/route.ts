import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTENT_MODULE } from "../../../modules/content"
import ContentModuleService from "../../../modules/content/service"

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const contentService: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const { type } = req.query as { type?: string }
  const filters = type ? { type } : {}
  const blocks = await contentService.listContentBlocks(filters, { order: { sort_order: "ASC" } })
  res.json({ blocks })
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const contentService: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const block = await contentService.createContentBlocks(req.body as any)
  res.json({ block })
}
