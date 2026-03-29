import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { NEWSLETTER_MODULE } from "../../../modules/newsletter"
import NewsletterModuleService from "../../../modules/newsletter/service"

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const newsletterService: NewsletterModuleService = req.scope.resolve(NEWSLETTER_MODULE)
  const { email } = req.body as { email: string }

  if (!email) {
    return res.status(400).json({ message: "E-posta adresi gerekli." })
  }

  try {
    await newsletterService.createSubscribers({ email })
    res.json({ success: true })
  } catch (e: any) {
    if (e.message?.includes("unique")) {
      return res.status(409).json({ message: "Bu e-posta zaten kayıtlı." })
    }
    res.status(500).json({ message: "Bir hata oluştu." })
  }
}
