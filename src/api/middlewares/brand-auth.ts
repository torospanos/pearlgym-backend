import jwt from "jsonwebtoken"
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

const JWT_SECRET = process.env.JWT_SECRET || "supersecret"

export function signBrandToken(brandId: string): string {
  return jwt.sign({ brand_id: brandId, role: "brand" }, JWT_SECRET, { expiresIn: "7d" })
}

export function getBrandIdFromRequest(req: MedusaRequest): string | null {
  const auth = req.headers["authorization"]
  if (!auth?.startsWith("Bearer ")) return null
  try {
    const token = auth.slice(7)
    const payload = jwt.verify(token, JWT_SECRET) as { brand_id: string; role?: string }
    if (payload.role !== "brand") return null
    return payload.brand_id
  } catch {
    return null
  }
}
