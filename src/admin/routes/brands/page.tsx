import { defineRouteConfig } from "@medusajs/admin-sdk"
import { useState, useEffect } from "react"

export const config = defineRouteConfig({
  label: "Marka / Firma Yönetimi",
})

type Brand = {
  id: string
  name: string
  handle: string
  email: string
  phone: string | null
  description: string | null
  logo_url: string | null
  website: string | null
  status: "pending" | "active" | "rejected"
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Beklemede",
  active: "Aktif",
  rejected: "Reddedildi",
}
const STATUS_COLORS: Record<string, string> = {
  pending: "background:#78350f;color:#fcd34d",
  active: "background:#14532d;color:#86efac",
  rejected: "background:#7f1d1d;color:#fca5a5",
}

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  website: "",
  description: "",
  logo_url: "",
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [tab, setTab] = useState<"list" | "form" | "detail">("list")
  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState<string | null>(null)
  const [selected, setSelected] = useState<Brand | null>(null)
  const [newPassword, setNewPassword] = useState("")
  const [passwordMsg, setPasswordMsg] = useState("")

  const fetchBrands = async () => {
    const res = await fetch("/admin/brands", { credentials: "include" })
    const data = await res.json()
    setBrands(data.brands || [])
  }

  useEffect(() => {
    fetchBrands()
  }, [])

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    const url = editId ? `/admin/brands/${editId}` : "/admin/brands"
    const method = editId ? "PUT" : "POST"
    const res = await fetch(url, {
      method,
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      setForm(emptyForm)
      setEditId(null)
      setTab("list")
      fetchBrands()
    } else {
      const d = await res.json().catch(() => ({}))
      alert(d.message || "İşlem başarısız")
    }
  }

  const editBrand = (b: Brand) => {
    setEditId(b.id)
    setForm({
      name: b.name,
      email: b.email,
      phone: b.phone || "",
      website: b.website || "",
      description: b.description || "",
      logo_url: b.logo_url || "",
    })
    setTab("form")
  }

  const deleteBrand = async (id: string) => {
    if (!confirm("Bu firmayı silmek istediğinize emin misiniz?")) return
    await fetch(`/admin/brands/${id}`, { method: "DELETE", credentials: "include" })
    fetchBrands()
  }

  const approveBrand = async (id: string) => {
    await fetch(`/admin/brands/${id}/approve`, { method: "POST", credentials: "include" })
    fetchBrands()
  }
  const rejectBrand = async (id: string) => {
    await fetch(`/admin/brands/${id}/reject`, { method: "POST", credentials: "include" })
    fetchBrands()
  }

  const setPassword = async (id: string) => {
    if (newPassword.length < 6) {
      setPasswordMsg("Şifre en az 6 karakter olmalı")
      return
    }
    const res = await fetch(`/admin/brands/${id}/set-password`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPassword }),
    })
    if (res.ok) {
      setPasswordMsg("✓ Şifre belirlendi")
      setNewPassword("")
    } else {
      const d = await res.json().catch(() => ({}))
      setPasswordMsg(d.message || "Hata")
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600 }}>Marka / Firma Yönetimi</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setTab("list")} style={tabBtn(tab === "list")}>Liste</button>
          <button
            onClick={() => { setEditId(null); setForm(emptyForm); setTab("form") }}
            style={tabBtn(tab === "form")}
          >+ Yeni</button>
        </div>
      </div>

      {tab === "list" && (
        <div style={{ display: "grid", gap: 8 }}>
          {brands.length === 0 ? (
            <p style={{ color: "#9ca3af" }}>Kayıtlı firma yok.</p>
          ) : (
            brands.map((b) => (
              <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: 14, background: "#1f2937", border: "1px solid #374151", borderRadius: 10 }}>
                {b.logo_url ? (
                  <img src={b.logo_url} alt={b.name} style={{ width: 48, height: 48, borderRadius: 8, objectFit: "cover" }} />
                ) : (
                  <div style={{ width: 48, height: 48, borderRadius: 8, background: "#374151", display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af", fontWeight: 600 }}>
                    {b.name?.charAt(0)}
                  </div>
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ color: "white", fontWeight: 600 }}>{b.name}</div>
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>{b.email}{b.website && ` · ${b.website}`}</div>
                </div>
                <span style={{ ...statusStyle(b.status) }}>{STATUS_LABELS[b.status]}</span>
                <button onClick={() => { setSelected(b); setTab("detail"); setPasswordMsg("") }} style={smallBtn("#3b82f6")}>Detay</button>
                <button onClick={() => editBrand(b)} style={smallBtn("#6b7280")}>Düzenle</button>
                {b.status === "pending" && (
                  <>
                    <button onClick={() => approveBrand(b.id)} style={smallBtn("#16a34a")}>Onayla</button>
                    <button onClick={() => rejectBrand(b.id)} style={smallBtn("#dc2626")}>Reddet</button>
                  </>
                )}
                <button onClick={() => deleteBrand(b.id)} style={smallBtn("#7f1d1d")}>Sil</button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "form" && (
        <form onSubmit={submitForm} style={formBox}>
          {(["name", "email", "phone", "website", "logo_url"] as const).map((k) => (
            <div key={k}>
              <label style={lbl}>
                {k === "name" ? "Firma Adı" : k === "email" ? "E-posta" : k === "phone" ? "Telefon" : k === "website" ? "Web Sitesi" : "Logo URL"}
                {(k === "name" || k === "email") && <span style={{ color: "#dc2626" }}> *</span>}
              </label>
              <input
                required={k === "name" || k === "email"}
                type={k === "email" ? "email" : k === "website" || k === "logo_url" ? "url" : "text"}
                value={(form as any)[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                style={inp}
              />
            </div>
          ))}
          <div>
            <label style={lbl}>Açıklama</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              style={{ ...inp, fontFamily: "inherit" }}
            />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" style={smallBtn("#16a34a")}>{editId ? "Güncelle" : "Oluştur"}</button>
            <button type="button" onClick={() => { setTab("list"); setEditId(null); setForm(emptyForm) }} style={smallBtn("#6b7280")}>İptal</button>
          </div>
        </form>
      )}

      {tab === "detail" && selected && (
        <div style={{ display: "grid", gap: 12 }}>
          <button onClick={() => setTab("list")} style={{ ...smallBtn("#6b7280"), alignSelf: "flex-start" }}>← Listeye dön</button>

          <div style={{ background: "#1f2937", border: "1px solid #374151", borderRadius: 10, padding: 16 }}>
            <h2 style={{ color: "white", marginBottom: 4 }}>{selected.name}</h2>
            <p style={{ color: "#9ca3af", fontSize: 13 }}>
              {selected.email} {selected.phone && `· ${selected.phone}`} {selected.website && `· ${selected.website}`}
            </p>
            {selected.description && (
              <p style={{ color: "#d1d5db", fontSize: 13, marginTop: 8 }}>{selected.description}</p>
            )}
          </div>

          <div style={{ background: "#1f2937", border: "1px solid #374151", borderRadius: 10, padding: 16 }}>
            <h3 style={{ color: "white", fontSize: 14, marginBottom: 8 }}>🔑 Marka Şifresi Belirle</h3>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Yeni şifre (en az 6 karakter)"
                style={inp}
              />
              <button type="button" onClick={() => setPassword(selected.id)} style={smallBtn("#16a34a")}>Belirle</button>
            </div>
            {passwordMsg && <p style={{ marginTop: 6, fontSize: 12, color: passwordMsg.startsWith("✓") ? "#86efac" : "#fca5a5" }}>{passwordMsg}</p>}
            <p style={{ marginTop: 8, fontSize: 12, color: "#9ca3af" }}>
              Marka /brand-panel adresinden bu şifre ile giriş yapabilir.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

const tabBtn = (active: boolean): React.CSSProperties => ({
  padding: "6px 14px",
  background: active ? "#3b82f6" : "transparent",
  border: "1px solid #4b5563",
  borderRadius: 6,
  color: active ? "white" : "#d1d5db",
  cursor: "pointer",
  fontSize: 13,
})
const smallBtn = (bg: string): React.CSSProperties => ({
  padding: "6px 12px",
  background: bg,
  color: "white",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontSize: 12,
})
const statusStyle = (s: string): React.CSSProperties => {
  const [bg, color] = (STATUS_COLORS[s] || "background:#374151;color:#9ca3af").split(";").map((p) => p.split(":")[1])
  return { background: bg, color, padding: "3px 10px", borderRadius: 12, fontSize: 11, fontWeight: 600 }
}
const inp: React.CSSProperties = {
  width: "100%",
  padding: "8px 10px",
  background: "#111827",
  border: "1px solid #4b5563",
  borderRadius: 6,
  color: "white",
  fontSize: 13,
}
const lbl: React.CSSProperties = { display: "block", fontSize: 12, color: "#d1d5db", marginBottom: 4 }
const formBox: React.CSSProperties = {
  display: "grid",
  gap: 12,
  maxWidth: 600,
  background: "#1f2937",
  border: "1px solid #374151",
  borderRadius: 10,
  padding: 16,
}
