import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { IProductModuleService } from "@medusajs/framework/types"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

// POST /admin/vendors/products/:productId/approve
// Vendor ürününü onayla → status=published, metadata.approval_status=approved
export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const productId = req.params.productId
  const productService: IProductModuleService = req.scope.resolve(Modules.PRODUCT)

  try {
    const product = await productService.retrieveProduct(productId)
    if (!product) return res.status(404).json({ message: "Ürün bulunamadı" })

    await updateProductsWorkflow(req.scope).run({
      input: {
        selector: { id: productId },
        update: {
          status: "published",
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
    console.error("APPROVE PRODUCT ERROR:", e.message)
    res.status(400).json({ message: e.message })
  }
}
