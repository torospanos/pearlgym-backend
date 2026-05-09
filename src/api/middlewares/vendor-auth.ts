import jwt from "jsonwebtoken"
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

const JWT_SECRET = process.env.JWT_SECRET || "supersecret"

export function signVendorToken(vendorId: string): string {
  return jwt.sign({ vendor_id: vendorId }, JWT_SECRET, { expiresIn: "7d" })
}

export function getVendorIdFromRequest(req: MedusaRequest): string | null {
  const auth = req.headers["authorization"]
  if (!auth?.startsWith("Bearer ")) return null
  try {
    const token = auth.slice(7)
    const payload = jwt.verify(token, JWT_SECRET) as { vendor_id: string }
    return payload.vendor_id
  } catch {
    return null
  }
}

export function requireVendorAuth(
  req: MedusaRequest,
  res: MedusaResponse,
  next: () => void
) {
  const vendorId = getVendorIdFromRequest(req)
  if (!vendorId) {
    return res.status(401).json({ message: "Giriş yapmanız gerekiyor" })
  }
  ;(req as any).vendor_id = vendorId
  next()
}
