import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { NEWSLETTER_MODULE } from "../../../modules/newsletter"
import NewsletterModuleService from "../../../modules/newsletter/service"

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const newsletterService: NewsletterModuleService = req.scope.resolve(NEWSLETTER_MODULE)
  const subscribers = await newsletterService.listSubscribers({}, { order: { created_at: "DESC" } })
  res.json({ subscribers, count: subscribers.length })
}
