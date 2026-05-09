import { defineRouteConfig } from "@medusajs/admin-sdk"
import { useState, useEffect } from "react"

export const config = defineRouteConfig({
  label: "Marka Ürün Onayları",
})

type PendingProduct = {
  id: string
  title: string
  handle: string
  thumbnail: string | null
  description: string | null
  metadata: any
  created_at: string
  variants: any[]
  options: any[]
  images: { url: string }[]
  brand: { id: string; name: string; email: string } | null
}

export default function BrandProductsApprovalPage() {
  const [products, setProducts] = useState<PendingProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const fetchPending = async () => {
    setLoading(true)
    try {
      const res = await fetch("/admin/brands/pending-products", { credentials: "include" })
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
    if (!confirm("Bu marka ürününü onaylamak istediğinize emin misiniz?")) return
    setBusyId(id)
    try {
      const res = await fetch(`/admin/brands/products/${id}/approve`, {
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
      const res = await fetch(`/admin/brands/products/${id}/reject`, {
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
        <h1 style={{ fontSize: 22, fontWeight: 600 }}>Onay Bekleyen Marka Ürünleri</h1>
        <button onClick={fetchPending} style={{ padding: "6px 12px", background: "#374151", color: "white", border: "none", borderRadius: 6, fontSize: 13, cursor: "pointer" }}>↻ Yenile</button>
      </div>

      {loading ? (
        <p style={{ color: "#9ca3af" }}>Yükleniyor...</p>
      ) : products.length === 0 ? (
        <div style={{ padding: 40, textAlign: "center", border: "1px dashed #4b5563", borderRadius: 12, color: "#9ca3af" }}>
          Onay bekleyen marka ürünü yok.
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {products.map((p) => (
            <div key={p.id} style={{ padding: 16, background: "#1f2937", border: "1px solid #374151", borderRadius: 12 }}>
              <div style={{ display: "flex", gap: 16 }}>
                {p.thumbnail ? (
                  <img src={p.thumbnail} alt={p.title} style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 8 }} />
                ) : (
                  <div style={{ width: 96, height: 96, background: "#374151", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>📦</div>
                )}

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 600, color: "white", marginBottom: 4 }}>{p.title}</div>
                  <div style={{ fontSize: 13, color: "#9ca3af", marginBottom: 6 }}>
                    Marka: <strong style={{ color: "#e5e7eb" }}>{p.brand?.name ?? "—"}</strong>
                    {p.brand?.email && <span> ({p.brand.email})</span>}
                  </div>
                  {p.description && (
                    <p style={{ fontSize: 13, color: "#d1d5db", marginBottom: 6, lineHeight: 1.5 }}>
                      {p.description.length > 150 ? p.description.slice(0, 150) + "..." : p.description}
                    </p>
                  )}
                  <div style={{ fontSize: 12, color: "#6b7280" }}>
                    {p.variants?.length ?? 0} varyant · {p.images?.length ?? 0} görsel · Gönderim: {new Date(p.metadata?.submitted_at || p.created_at).toLocaleString("tr-TR")}
                  </div>

                  <button
                    onClick={() => setExpandedId(expandedId === p.id ? null : p.id)}
                    style={{ marginTop: 8, fontSize: 12, color: "#60a5fa", background: "transparent", border: "none", cursor: "pointer", padding: 0 }}
                  >
                    {expandedId === p.id ? "Detayları gizle ▲" : "Detayları göster ▼"}
                  </button>
                </div>
              </div>

              {expandedId === p.id && (
                <div style={{ marginTop: 12, padding: 12, background: "#111827", borderRadius: 8, fontSize: 12, color: "#d1d5db" }}>
                  {p.description && (
                    <div style={{ marginBottom: 10 }}>
                      <strong>Açıklama:</strong>
                      <p style={{ whiteSpace: "pre-wrap", marginTop: 4 }}>{p.description}</p>
                    </div>
                  )}
                  {p.options?.length > 0 && (
                    <div style={{ marginBottom: 10 }}>
                      <strong>Opsiyonlar:</strong>
                      <ul style={{ marginTop: 4, paddingLeft: 20 }}>
                        {p.options.map((o: any) => (
                          <li key={o.id}>{o.title}: {o.values?.map((v: any) => v.value).join(", ")}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {p.variants?.length > 0 && (
                    <div style={{ marginBottom: 10 }}>
                      <strong>Varyantlar:</strong>
                      <ul style={{ marginTop: 4, paddingLeft: 20 }}>
                        {p.variants.map((v: any) => (
                          <li key={v.id}>
                            {v.title}
                            {v.sku && ` — SKU: ${v.sku}`}
                            {v.barcode && ` · Barkod: ${v.barcode}`}
                            {v.weight && ` · ${v.weight}g`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {p.images?.length > 0 && (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                      {p.images.map((img: any, i: number) => (
                        <img key={i} src={img.url} alt="" style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 4 }} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {rejectingId === p.id ? (
                <div style={{ marginTop: 10, display: "flex", gap: 8, alignItems: "center" }}>
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Red sebebi (opsiyonel)"
                    style={{ flex: 1, padding: "6px 10px", background: "#111827", border: "1px solid #4b5563", borderRadius: 6, color: "white", fontSize: 13 }}
                  />
                  <button onClick={() => reject(p.id)} disabled={busyId === p.id} style={{ padding: "6px 12px", background: "#dc2626", color: "white", border: "none", borderRadius: 6, fontSize: 13, cursor: "pointer" }}>
                    {busyId === p.id ? "..." : "Reddet"}
                  </button>
                  <button onClick={() => { setRejectingId(null); setRejectReason("") }} style={{ padding: "6px 12px", background: "transparent", color: "#9ca3af", border: "1px solid #4b5563", borderRadius: 6, fontSize: 13, cursor: "pointer" }}>
                    İptal
                  </button>
                </div>
              ) : (
                <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                  <button onClick={() => approve(p.id)} disabled={busyId === p.id} style={{ padding: "6px 14px", background: "#16a34a", color: "white", border: "none", borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
                    {busyId === p.id ? "..." : "✓ Onayla"}
                  </button>
                  <button onClick={() => setRejectingId(p.id)} disabled={busyId === p.id} style={{ padding: "6px 14px", background: "transparent", color: "#fca5a5", border: "1px solid #b91c1c", borderRadius: 6, fontSize: 13, cursor: "pointer" }}>
                    ✕ Reddet
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
