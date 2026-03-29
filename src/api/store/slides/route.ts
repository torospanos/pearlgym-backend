import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { SLIDER_MODULE } from "../../../modules/slider"
import SliderModuleService from "../../../modules/slider/service"

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const sliderService: SliderModuleService = req.scope.resolve(SLIDER_MODULE)
  const slides = await sliderService.listSlides(
    { is_active: true },
    { order: { sort_order: "ASC" } }
  )
  res.json({ slides })
}
