import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CONTENT_MODULE } from "../../../../modules/content"
import ContentModuleService from "../../../../modules/content/service"

export const PUT = async (req: MedusaRequest, res: MedusaResponse) => {
  const contentService: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  const block = await contentService.updateContentBlocks({ id: req.params.id, ...req.body as any })
  res.json({ block })
}

export const DELETE = async (req: MedusaRequest, res: MedusaResponse) => {
  const contentService: ContentModuleService = req.scope.resolve(CONTENT_MODULE)
  await contentService.deleteContentBlocks(req.params.id)
  res.json({ success: true })
}
