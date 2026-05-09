import { defineRouteConfig } from "@medusajs/admin-sdk"
import { useState, useEffect, useRef } from "react"

export const config = defineRouteConfig({
  label: "Satıcı Yönetimi",
})

type Vendor = {
  id: string
  name: string
  handle: string
  email: string
  phone: string | null
  description: string | null
  logo_url: string | null
  commission_rate: number
  status: "pending" | "active" | "rejected"
}

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  description: "",
  logo_url: "",
  commission_rate: 0,
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Beklemede",
  active: "Aktif",
  rejected: "Reddedildi",
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-900 text-yellow-300",
  active: "bg-green-900 text-green-400",
  rejected: "bg-red-900 text-red-400",
}

export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null)
  const [productId, setProductId] = useState("")
  const [products, setProducts] = useState<any[]>([])
  const [allProducts, setAllProducts] = useState<any[]>([])
  const [productSearch, setProductSearch] = useState("")
  const [showDropdown, setShowDropdown] = useState(false)
  const [tab, setTab] = useState<"list" | "form" | "detail">("list")
  const [newPassword, setNewPassword] = useState("")
  const [passwordMsg, setPasswordMsg] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)

  const fetchVendors = async () => {
    const res = await fetch("/admin/vendors", { credentials: "include" })
    const data = await res.json()
    setVendors(data.vendors || [])
  }

  const fetchVendorProducts = async (id: string) => {
    const res = await fetch(`/admin/vendors/${id}/products`, { credentials: "include" })
    const data = await res.json()
    setProducts(data.products || [])
  }

  const fetchAllProducts = async (q = "") => {
    const url = q ? `/admin/products?q=${encodeURIComponent(q)}&limit=20` : `/admin/products?limit=20`
    const res = await fetch(url, { credentials: "include" })
    const data = await res.json()
    setAllProducts(data.products || [])
  }

  useEffect(() => { fetchVendors() }, [])

  // Dropdown dışına tıklayınca kapat
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    if (editId) {
      await fetch(`/admin/vendors/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      })
      setEditId(null)
    } else {
      await fetch("/admin/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      })
    }
    setForm(emptyForm)
    setLoading(false)
    fetchVendors()
    setTab("list")
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Bu satıcıyı silmek istediğinize emin misiniz?")) return
    await fetch(`/admin/vendors/${id}`, { method: "DELETE", credentials: "include" })
    fetchVendors()
  }

  const handleEdit = (vendor: Vendor) => {
    setEditId(vendor.id)
    setForm({
      name: vendor.name,
      email: vendor.email,
      phone: vendor.phone || "",
      description: vendor.description || "",
      logo_url: vendor.logo_url || "",
      commission_rate: vendor.commission_rate,
    })
    setTab("form")
  }

  const handleApprove = async (id: string) => {
    await fetch(`/admin/vendors/${id}/approve`, { method: "POST", credentials: "include" })
    fetchVendors()
    if (selectedVendor?.id === id) setSelectedVendor({ ...selectedVendor, status: "active" })
  }

  const handleReject = async (id: string) => {
    await fetch(`/admin/vendors/${id}/reject`, { method: "POST", credentials: "include" })
    fetchVendors()
    if (selectedVendor?.id === id) setSelectedVendor({ ...selectedVendor, status: "rejected" })
  }

  const handleOpenDetail = (vendor: Vendor) => {
    setSelectedVendor(vendor)
    fetchVendorProducts(vendor.id)
    fetchAllProducts()
    setProductId("")
    setProductSearch("")
    setNewPassword("")
    setPasswordMsg("")
    setTab("detail")
  }

  const handleSetPassword = async () => {
    if (!selectedVendor || newPassword.length < 6) {
      setPasswordMsg("Şifre en az 6 karakter olmalıdır")
      return
    }
    const res = await fetch(`/admin/vendors/${selectedVendor.id}/set-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ password: newPassword }),
    })
    const data = await res.json()
    setPasswordMsg(res.ok ? "✓ Şifre başarıyla belirlendi" : "Hata: " + data.message)
    setNewPassword("")
  }

  const handleAssignProduct = async () => {
    if (!productId || !selectedVendor) return
    const res = await fetch(`/admin/vendors/${selectedVendor.id}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ product_id: productId }),
    })
    const data = await res.json()
    if (!res.ok) {
      alert("Hata: " + (data.message || "Ürün atanamadı"))
      return
    }
    setProductId("")
    setProductSearch("")
    fetchVendorProducts(selectedVendor.id)
  }

  const handleRemoveProduct = async (pid: string) => {
    if (!selectedVendor) return
    await fetch(`/admin/vendors/${selectedVendor.id}/products`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ product_id: pid }),
    })
    fetchVendorProducts(selectedVendor.id)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Satıcı Yönetimi</h1>
        <div className="flex gap-2">
          {tab !== "list" && (
            <button
              onClick={() => { setTab("list"); setEditId(null); setForm(emptyForm) }}
              className="border border-gray-600 text-gray-300 px-4 py-2 rounded font-medium text-sm"
            >
              ← Listeye Dön
            </button>
          )}
          {tab === "list" && (
            <button
              onClick={() => { setTab("form"); setEditId(null); setForm(emptyForm) }}
              className="bg-orange-500 text-white px-4 py-2 rounded font-medium text-sm hover:bg-orange-600"
            >
              + Yeni Satıcı
            </button>
          )}
        </div>
      </div>

      {/* FORM */}
      {tab === "form" && (
        <div className="border border-gray-700 p-6 rounded-lg max-w-2xl">
          <h2 className="font-semibold text-lg mb-4">{editId ? "Satıcıyı Düzenle" : "Yeni Satıcı Ekle"}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            {[
              { label: "Satıcı Adı *", key: "name", required: true },
              { label: "E-posta *", key: "email", required: true },
              { label: "Telefon", key: "phone" },
              { label: "Logo URL", key: "logo_url" },
            ].map(({ label, key, required }) => (
              <div key={key} className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-400">{label}</label>
                <input
                  type="text"
                  required={required}
                  value={(form as any)[key]}
                  onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                  className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent"
                />
              </div>
            ))}
            <div className="col-span-2 flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-400">Açıklama</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-400">Komisyon Oranı (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.commission_rate}
                onChange={(e) => setForm((p) => ({ ...p, commission_rate: parseFloat(e.target.value) }))}
                className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent"
              />
            </div>
            <div className="col-span-2 flex gap-2 mt-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-orange-500 text-white px-6 py-2 rounded font-semibold hover:bg-orange-600 disabled:opacity-50"
              >
                {loading ? "Kaydediliyor..." : editId ? "Güncelle" : "Ekle"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DETAIL */}
      {tab === "detail" && selectedVendor && (
        <div className="space-y-6">
          <div className="border border-gray-700 p-6 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                {selectedVendor.logo_url && (
                  <img src={selectedVendor.logo_url} alt={selectedVendor.name} className="w-16 h-16 rounded-lg object-cover" />
                )}
                <div>
                  <h2 className="text-xl font-bold">{selectedVendor.name}</h2>
                  <p className="text-gray-400 text-sm">@{selectedVendor.handle}</p>
                  <p className="text-gray-400 text-sm">{selectedVendor.email}</p>
                  {selectedVendor.phone && <p className="text-gray-400 text-sm">{selectedVendor.phone}</p>}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[selectedVendor.status]}`}>
                  {STATUS_LABELS[selectedVendor.status]}
                </span>
                <p className="text-sm text-gray-400">Komisyon: %{selectedVendor.commission_rate}</p>
              </div>
            </div>
            {selectedVendor.description && (
              <p className="mt-4 text-gray-300 text-sm">{selectedVendor.description}</p>
            )}
            <div className="flex gap-2 mt-4">
              {selectedVendor.status === "pending" && (
                <>
                  <button onClick={() => handleApprove(selectedVendor.id)} className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700">Onayla</button>
                  <button onClick={() => handleReject(selectedVendor.id)} className="bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700">Reddet</button>
                </>
              )}
              {selectedVendor.status === "active" && (
                <button onClick={() => handleReject(selectedVendor.id)} className="border border-red-600 text-red-400 px-4 py-2 rounded text-sm hover:bg-red-900">Deaktive Et</button>
              )}
              {selectedVendor.status === "rejected" && (
                <button onClick={() => handleApprove(selectedVendor.id)} className="border border-green-600 text-green-400 px-4 py-2 rounded text-sm hover:bg-green-900">Yeniden Onayla</button>
              )}
              <button onClick={() => handleEdit(selectedVendor)} className="border border-gray-600 text-gray-300 px-4 py-2 rounded text-sm">Düzenle</button>
            </div>
          </div>

          {/* Panel Şifresi */}
          <div className="border border-gray-700 p-6 rounded-lg">
            <h3 className="font-semibold text-lg mb-1">Satıcı Panel Şifresi</h3>
            <p className="text-xs text-gray-400 mb-4">Satıcının kendi paneline giriş yapabilmesi için şifre belirleyin.</p>
            <div className="flex gap-2 items-center">
              <input
                type="password"
                placeholder="Yeni şifre (min. 6 karakter)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent flex-1"
              />
              <button
                onClick={handleSetPassword}
                className="bg-orange-500 text-white px-4 py-2 rounded text-sm hover:bg-orange-600"
              >
                Kaydet
              </button>
            </div>
            {passwordMsg && (
              <p className={`mt-2 text-sm ${passwordMsg.startsWith("✓") ? "text-green-400" : "text-red-400"}`}>
                {passwordMsg}
              </p>
            )}
          </div>

          {/* Ürün Atama */}
          <div className="border border-gray-700 p-6 rounded-lg">
            <h3 className="font-semibold text-lg mb-4">Ürün Ata</h3>
            <div className="flex gap-2 mb-4" ref={dropdownRef}>
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Ürün adı veya SKU ile ara..."
                  value={productSearch}
                  onChange={(e) => {
                    setProductSearch(e.target.value)
                    setProductId("")
                    fetchAllProducts(e.target.value)
                    setShowDropdown(true)
                  }}
                  onFocus={() => { fetchAllProducts(productSearch); setShowDropdown(true) }}
                  className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent w-full"
                />
                {showDropdown && allProducts.length > 0 && (
                  <div className="absolute z-10 top-full left-0 right-0 bg-gray-900 border border-gray-600 rounded mt-1 max-h-52 overflow-y-auto shadow-lg">
                    {allProducts.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setProductId(p.id)
                          setProductSearch(p.title)
                          setShowDropdown(false)
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-gray-700 text-sm flex items-center justify-between gap-2"
                      >
                        <span className="font-medium">{p.title}</span>
                        <span className="text-gray-400 text-xs font-mono">{p.variants?.[0]?.sku || ""}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={handleAssignProduct}
                disabled={!productId}
                className="bg-orange-500 text-white px-4 py-2 rounded text-sm hover:bg-orange-600 disabled:opacity-40"
              >
                Ata
              </button>
            </div>
            <div className="border border-gray-700 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-700">
                  <tr>
                    <th className="text-left px-4 py-3 text-gray-400 font-medium">Ürün ID</th>
                    <th className="text-left px-4 py-3 text-gray-400 font-medium">Ad</th>
                    <th className="text-left px-4 py-3 text-gray-400 font-medium">Durum</th>
                    <th className="text-left px-4 py-3 text-gray-400 font-medium">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b border-gray-700">
                      <td className="px-4 py-3 font-mono text-xs text-gray-400">{p.id}</td>
                      <td className="px-4 py-3">{p.title}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${p.status === "published" ? "bg-green-900 text-green-400" : "bg-gray-700 text-gray-400"}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleRemoveProduct(p.id)} className="text-red-500 hover:underline text-xs">Kaldır</button>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">Bu satıcıya henüz ürün atanmadı</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* LIST */}
      {tab === "list" && (
        <div className="border border-gray-700 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-700">
              <tr>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Satıcı</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">E-posta</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Komisyon</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Durum</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((vendor) => (
                <tr key={vendor.id} className="border-b border-gray-700 hover:bg-gray-800/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {vendor.logo_url && (
                        <img src={vendor.logo_url} alt={vendor.name} className="w-8 h-8 rounded object-cover" />
                      )}
                      <div>
                        <p className="font-medium">{vendor.name}</p>
                        <p className="text-xs text-gray-400">@{vendor.handle}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-300">{vendor.email}</td>
                  <td className="px-4 py-3">%{vendor.commission_rate}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[vendor.status]}`}>
                      {STATUS_LABELS[vendor.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleOpenDetail(vendor)} className="text-blue-400 hover:underline text-xs">Detay</button>
                      {vendor.status === "pending" && (
                        <>
                          <button onClick={() => handleApprove(vendor.id)} className="text-green-400 hover:underline text-xs">Onayla</button>
                          <button onClick={() => handleReject(vendor.id)} className="text-red-400 hover:underline text-xs">Reddet</button>
                        </>
                      )}
                      <button onClick={() => handleEdit(vendor)} className="text-gray-400 hover:underline text-xs">Düzenle</button>
                      <button onClick={() => handleDelete(vendor.id)} className="text-red-500 hover:underline text-xs">Sil</button>
                    </div>
                  </td>
                </tr>
              ))}
              {vendors.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                    Henüz satıcı eklenmedi. "+ Yeni Satıcı" butonuna tıklayın.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
