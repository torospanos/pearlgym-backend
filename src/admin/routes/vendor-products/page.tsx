import { defineRouteConfig } from "@medusajs/admin-sdk"
import { useState, useEffect } from "react"

export const config = defineRouteConfig({
  label: "Ürün Onayları",
})

type PendingProduct = {
  id: string
  title: string
  handle: string
  status: string
  thumbnail: string | null
  description: string | null
  metadata: any
  created_at: string
  variants: any[]
  vendor: { id: string; name: string; email: string } | null
}

export default function VendorProductsApprovalPage() {
  const [products, setProducts] = useState<PendingProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState("")

  const fetchPending = async () => {
    setLoading(true)
    try {
      const res = await fetch("/admin/vendors/pending-products", { credentials: "include" })
      const data = await res.json()
      setProducts(data.products || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPending()
  }, [])

  const approve = async (id: string) => {
    if (!confirm("Bu ürünü onaylamak istediğinize emin misiniz?")) return
    setBusyId(id)
    try {
      const res = await fetch(`/admin/vendors/products/${id}/approve`, {
        method: "POST",
        credentials: "include",
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        alert(d.message || "Onaylama başarısız")
      } else {
        await fetchPending()
      }
    } finally {
      setBusyId(null)
    }
  }

  const reject = async (id: string) => {
    setBusyId(id)
    try {
      const res = await fetch(`/admin/vendors/products/${id}/reject`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: rejectReason || undefined }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        alert(d.message || "Reddetme başarısız")
      } else {
        setRejectingId(null)
        setRejectReason("")
        await fetchPending()
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600 }}>Onay Bekleyen Satıcı Ürünleri</h1>
        <button
          onClick={fetchPending}
          style={{ padding: "6px 12px", background: "#374151", color: "white", border: "none", borderRadius: 6, fontSize: 13, cursor: "pointer" }}
        >
          ↻ Yenile
        </button>
      </div>

      {loading ? (
        <p style={{ color: "#9ca3af" }}>Yükleniyor...</p>
      ) : products.length === 0 ? (
        <div style={{ padding: 40, textAlign: "center", border: "1px dashed #4b5563", borderRadius: 12, color: "#9ca3af" }}>
          Onay bekleyen ürün yok.
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {products.map((p) => (
            <div
              key={p.id}
              style={{
                display: "flex",
                gap: 16,
                padding: 16,
                background: "#1f2937",
                border: "1px solid #374151",
                borderRadius: 12,
              }}
            >
              {p.thumbnail ? (
                <img
                  src={p.thumbnail}
                  alt={p.title}
                  style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 8 }}
                />
              ) : (
                <div style={{ width: 96, height: 96, background: "#374151", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>
                  📦
                </div>
              )}

              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 600, color: "white", marginBottom: 4 }}>{p.title}</div>
                <div style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6 }}>
                  Satıcı: <strong style={{ color: "#e5e7eb" }}>{p.vendor?.name ?? "—"}</strong>
                  {p.vendor?.email && <span> ({p.vendor.email})</span>}
                </div>
                {p.description && (
                  <p style={{ fontSize: 13, color: "#d1d5db", marginBottom: 6, lineHeight: 1.5 }}>
                    {p.description.length > 200 ? p.description.slice(0, 200) + "..." : p.description}
                  </p>
                )}
                <div style={{ fontSize: 12, color: "#6b7280" }}>
                  Gönderim: {new Date(p.metadata?.submitted_at || p.created_at).toLocaleString("tr-TR")}
                </div>

                {rejectingId === p.id ? (
                  <div style={{ marginTop: 10, display: "flex", gap: 8, alignItems: "center" }}>
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Red sebebi (opsiyonel)"
                      style={{ flex: 1, padding: "6px 10px", background: "#111827", border: "1px solid #4b5563", borderRadius: 6, color: "white", fontSize: 13 }}
                    />
                    <button
                      onClick={() => reject(p.id)}
                      disabled={busyId === p.id}
                      style={{ padding: "6px 12px", background: "#dc2626", color: "white", border: "none", borderRadius: 6, fontSize: 13, cursor: "pointer" }}
                    >
                      {busyId === p.id ? "..." : "Reddet"}
                    </button>
                    <button
                      onClick={() => { setRejectingId(null); setRejectReason("") }}
                      style={{ padding: "6px 12px", background: "transparent", color: "#9ca3af", border: "1px solid #4b5563", borderRadius: 6, fontSize: 13, cursor: "pointer" }}
                    >
                      İptal
                    </button>
                  </div>
                ) : (
                  <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                    <button
                      onClick={() => approve(p.id)}
                      disabled={busyId === p.id}
                      style={{ padding: "6px 14px", background: "#16a34a", color: "white", border: "none", borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: "pointer" }}
                    >
                      {busyId === p.id ? "..." : "✓ Onayla"}
                    </button>
                    <button
                      onClick={() => setRejectingId(p.id)}
                      disabled={busyId === p.id}
                      style={{ padding: "6px 14px", background: "transparent", color: "#fca5a5", border: "1px solid #b91c1c", borderRadius: 6, fontSize: 13, cursor: "pointer" }}
                    >
                      ✕ Reddet
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
