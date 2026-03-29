import { defineRouteConfig } from "@medusajs/admin-sdk"
import { useState, useEffect } from "react"

export const config = defineRouteConfig({
  label: "İçerik Yönetimi",
})

type ContentBlock = {
  id: string
  type: string
  data: Record<string, any>
  sort_order: number
  is_active: boolean
}

type Tab = "announcement" | "campaign" | "feature" | "review"

const tabs: { key: Tab; label: string }[] = [
  { key: "announcement", label: "🎉 Duyuru Bandı" },
  { key: "campaign", label: "📢 Kampanya Bannerları" },
  { key: "feature", label: "✅ Neden Biz?" },
  { key: "review", label: "⭐ Müşteri Yorumları" },
]

const emptyForms: Record<Tab, Record<string, any>> = {
  announcement: { text: "", code: "", link: "/store", bg_from: "#ea580c", bg_to: "#f97316" },
  campaign: { badge: "", title: "", subtitle: "", cta_text: "", cta_href: "/store", bg_from: "#ea580c", bg_to: "#fb923c" },
  feature: { icon: "🏆", title: "", description: "" },
  review: { name: "", rating: 5, comment: "", product: "", date: "" },
}

const fieldLabels: Record<Tab, { key: string; label: string; type?: string }[]> = {
  announcement: [
    { key: "text", label: "Duyuru Metni" },
    { key: "code", label: "İndirim Kodu" },
    { key: "link", label: "Link" },
    { key: "bg_from", label: "Başlangıç Rengi", type: "color" },
    { key: "bg_to", label: "Bitiş Rengi", type: "color" },
  ],
  campaign: [
    { key: "badge", label: "Rozet (örn: Özel Kampanya)" },
    { key: "title", label: "Başlık" },
    { key: "subtitle", label: "Alt Başlık" },
    { key: "cta_text", label: "Buton Metni" },
    { key: "cta_href", label: "Buton Linki" },
    { key: "bg_from", label: "Başlangıç Rengi", type: "color" },
    { key: "bg_to", label: "Bitiş Rengi", type: "color" },
  ],
  feature: [
    { key: "icon", label: "İkon (emoji)" },
    { key: "title", label: "Başlık" },
    { key: "description", label: "Açıklama" },
  ],
  review: [
    { key: "name", label: "İsim" },
    { key: "rating", label: "Puan (1-5)", type: "number" },
    { key: "comment", label: "Yorum" },
    { key: "product", label: "Ürün" },
    { key: "date", label: "Tarih (örn: Mart 2026)" },
  ],
}

export default function ContentPage() {
  const [activeTab, setActiveTab] = useState<Tab>("announcement")
  const [blocks, setBlocks] = useState<ContentBlock[]>([])
  const [form, setForm] = useState<Record<string, any>>(emptyForms.announcement)
  const [editId, setEditId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sortOrder, setSortOrder] = useState(0)
  const [isActive, setIsActive] = useState(true)

  const fetchBlocks = async (type: Tab) => {
    const res = await fetch(`/admin/content-blocks?type=${type}`, { credentials: "include" })
    const data = await res.json()
    setBlocks(data.blocks || [])
  }

  useEffect(() => {
    fetchBlocks(activeTab)
    setForm(emptyForms[activeTab])
    setEditId(null)
  }, [activeTab])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const payload = { type: activeTab, data: form, sort_order: sortOrder, is_active: isActive }
    if (editId) {
      await fetch(`/admin/content-blocks/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      })
      setEditId(null)
    } else {
      await fetch("/admin/content-blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      })
    }
    setForm(emptyForms[activeTab])
    setSortOrder(0)
    setIsActive(true)
    setLoading(false)
    fetchBlocks(activeTab)
  }

  const handleDelete = async (id: string) => {
    await fetch(`/admin/content-blocks/${id}`, { method: "DELETE", credentials: "include" })
    fetchBlocks(activeTab)
  }

  const handleEdit = (block: ContentBlock) => {
    setEditId(block.id)
    setForm(block.data)
    setSortOrder(block.sort_order)
    setIsActive(block.is_active)
  }

  const fields = fieldLabels[activeTab]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">İçerik Yönetimi</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition -mb-px ${
              activeTab === tab.key
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="border border-gray-700 p-6 rounded-lg mb-8 grid grid-cols-2 gap-4">
        <h2 className="col-span-2 font-semibold text-lg">
          {editId ? "Düzenle" : "Yeni Ekle"}
        </h2>
        {fields.map(({ key, label, type }) => (
          <div key={key} className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-400">{label}</label>
            {type === "color" ? (
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={form[key] || "#000000"}
                  onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                  className="h-10 w-16 rounded"
                />
                <input
                  type="text"
                  value={form[key] || ""}
                  onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                  className="border border-gray-600 rounded px-3 py-2 text-sm flex-1 bg-transparent"
                />
              </div>
            ) : (
              <input
                type={type || "text"}
                value={form[key] ?? ""}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: type === "number" ? parseInt(e.target.value) : e.target.value }))}
                className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent"
              />
            )}
          </div>
        ))}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-400">Sıra</label>
          <input type="number" value={sortOrder} onChange={(e) => setSortOrder(parseInt(e.target.value))} className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent" />
        </div>
        <div className="flex items-center gap-2 mt-4">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} id="is_active" />
          <label htmlFor="is_active" className="text-sm font-medium text-gray-400">Aktif</label>
        </div>
        <div className="col-span-2 flex gap-2">
          <button type="submit" disabled={loading} className="bg-orange-500 text-white px-6 py-2 rounded font-semibold hover:bg-orange-600 disabled:opacity-50">
            {loading ? "Kaydediliyor..." : editId ? "Güncelle" : "Ekle"}
          </button>
          {editId && (
            <button type="button" onClick={() => { setEditId(null); setForm(emptyForms[activeTab]) }} className="border border-gray-600 text-gray-300 px-6 py-2 rounded font-semibold">
              İptal
            </button>
          )}
        </div>
      </form>

      {/* List */}
      <div className="border border-gray-700 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-700">
            <tr>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">İçerik</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Sıra</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Durum</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {blocks.map((block) => (
              <tr key={block.id} className="border-b border-gray-700">
                <td className="px-4 py-3">
                  <div className="font-medium">
                    {block.data.title || block.data.text || block.data.name || block.data.icon || "-"}
                  </div>
                  {block.data.subtitle || block.data.description || block.data.comment ? (
                    <div className="text-gray-400 text-xs mt-0.5 truncate max-w-xs">
                      {block.data.subtitle || block.data.description || block.data.comment}
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-3">{block.sort_order}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${block.is_active ? "bg-green-900 text-green-400" : "bg-gray-700 text-gray-400"}`}>
                    {block.is_active ? "Aktif" : "Pasif"}
                  </span>
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => handleEdit(block)} className="text-blue-400 hover:underline text-xs">Düzenle</button>
                  <button onClick={() => handleDelete(block.id)} className="text-red-400 hover:underline text-xs">Sil</button>
                </td>
              </tr>
            ))}
            {blocks.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">Henüz içerik eklenmedi</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
