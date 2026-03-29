import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { SLIDER_MODULE } from "../../../../modules/slider"
import SliderModuleService from "../../../../modules/slider/service"

export const PUT = async (req: MedusaRequest, res: MedusaResponse) => {
  const sliderService: SliderModuleService = req.scope.resolve(SLIDER_MODULE)
  const slide = await sliderService.updateSlides({ id: req.params.id, ...req.body as any })
  res.json({ slide })
}

export const DELETE = async (req: MedusaRequest, res: MedusaResponse) => {
  const sliderService: SliderModuleService = req.scope.resolve(SLIDER_MODULE)
  await sliderService.deleteSlides(req.params.id)
  res.json({ success: true })
}
