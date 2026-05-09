import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { IProductModuleService } from "@medusajs/framework/types"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

// POST /admin/brands/products/:productId/approve
// Marka ürününü onayla. Yine "draft" kalır (vendor fiyat ekleyince published yapılır).
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const productId = req.params.productId
  const productService: IProductModuleService = req.scope.resolve(Modules.PRODUCT)

  try {
    const product = await productService.retrieveProduct(productId)
    if (!product) return res.status(404).json({ message: "Ürün bulunamadı" })
    if (!(product.metadata as any)?.is_brand_master) {
      return res.status(400).json({ message: "Bu ürün marka ürünü değil" })
    }

    await updateProductsWorkflow(req.scope).run({
      input: {
        selector: { id: productId },
        update: {
          metadata: {
            ...(product.metadata || {}),
            approval_status: "approved",
            approved_at: new Date().toISOString(),
          },
        },
      },
    })

    res.json({ success: true })
  } catch (e: any) {
    console.error("BRAND APPROVE ERROR:", e.message)
    res.status(400).json({ message: e.message })
  }
}
