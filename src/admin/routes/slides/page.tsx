import { defineRouteConfig } from "@medusajs/admin-sdk"
import { useState, useEffect } from "react"

export const config = defineRouteConfig({
  label: "Slider Yönetimi",
})

type Slide = {
  id: string
  title: string
  subtitle: string
  cta_text: string
  cta_href: string
  bg_from: string
  bg_to: string
  sort_order: number
  is_active: boolean
}

const emptyForm = {
  title: "",
  subtitle: "",
  cta_text: "",
  cta_href: "/store",
  bg_from: "#f97316",
  bg_to: "#fb923c",
  sort_order: 0,
  is_active: true,
}

export default function SlidesPage() {
  const [slides, setSlides] = useState<Slide[]>([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)

  const fetchSlides = async () => {
    const res = await fetch("/admin/slides", { credentials: "include" })
    const data = await res.json()
    setSlides(data.slides || [])
  }

  useEffect(() => { fetchSlides() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    if (editId) {
      await fetch(`/admin/slides/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      })
      setEditId(null)
    } else {
      await fetch("/admin/slides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      })
    }
    setForm(emptyForm)
    setLoading(false)
    fetchSlides()
  }

  const handleDelete = async (id: string) => {
    await fetch(`/admin/slides/${id}`, { method: "DELETE", credentials: "include" })
    fetchSlides()
  }

  const handleEdit = (slide: Slide) => {
    setEditId(slide.id)
    setForm({
      title: slide.title,
      subtitle: slide.subtitle,
      cta_text: slide.cta_text,
      cta_href: slide.cta_href,
      bg_from: slide.bg_from,
      bg_to: slide.bg_to,
      sort_order: slide.sort_order,
      is_active: slide.is_active,
    })
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Slider Yönetimi</h1>

      <form onSubmit={handleSubmit} className="border border-gray-700 p-6 rounded-lg mb-8 grid grid-cols-2 gap-4">
        <h2 className="col-span-2 font-semibold text-lg">{editId ? "Slide Düzenle" : "Yeni Slide Ekle"}</h2>
        {[
          { label: "Başlık", key: "title", required: true },
          { label: "Alt Başlık", key: "subtitle" },
          { label: "Buton Metni", key: "cta_text" },
          { label: "Buton Linki", key: "cta_href" },
        ].map(({ label, key, required }) => (
          <div key={key} className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-400">{label}</label>
            <input
              type="text"
              required={required}
              value={(form as any)[key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
              className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent"
            />
          </div>
        ))}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-400">Başlangıç Rengi (hex)</label>
          <div className="flex gap-2 items-center">
            <input type="color" value={form.bg_from} onChange={(e) => setForm((prev) => ({ ...prev, bg_from: e.target.value }))} className="h-10 w-16 rounded" />
            <input type="text" value={form.bg_from} onChange={(e) => setForm((prev) => ({ ...prev, bg_from: e.target.value }))} className="border border-gray-600 rounded px-3 py-2 text-sm flex-1 bg-transparent" />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-400">Bitiş Rengi (hex)</label>
          <div className="flex gap-2 items-center">
            <input type="color" value={form.bg_to} onChange={(e) => setForm((prev) => ({ ...prev, bg_to: e.target.value }))} className="h-10 w-16 rounded" />
            <input type="text" value={form.bg_to} onChange={(e) => setForm((prev) => ({ ...prev, bg_to: e.target.value }))} className="border border-gray-600 rounded px-3 py-2 text-sm flex-1 bg-transparent" />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-400">Sıra</label>
          <input type="number" value={form.sort_order} onChange={(e) => setForm((prev) => ({ ...prev, sort_order: parseInt(e.target.value) }))} className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent" />
        </div>
        <div className="flex items-center gap-2 mt-4">
          <input type="checkbox" checked={form.is_active} onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))} id="is_active" />
          <label htmlFor="is_active" className="text-sm font-medium text-gray-400">Aktif</label>
        </div>
        <div className="col-span-2 flex gap-2">
          <button type="submit" disabled={loading} className="bg-orange-500 text-white px-6 py-2 rounded font-semibold hover:bg-orange-600 disabled:opacity-50">
            {loading ? "Kaydediliyor..." : editId ? "Güncelle" : "Ekle"}
          </button>
          {editId && (
            <button type="button" onClick={() => { setEditId(null); setForm(emptyForm) }} className="border border-gray-600 text-gray-300 px-6 py-2 rounded font-semibold">
              İptal
            </button>
          )}
        </div>
      </form>

      <div className="border border-gray-700 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-700">
            <tr>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Başlık</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Alt Başlık</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Renkler</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Sıra</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Durum</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {slides.map((slide) => (
              <tr key={slide.id} className="border-b border-gray-700">
                <td className="px-4 py-3 font-medium">{slide.title}</td>
                <td className="px-4 py-3 text-gray-400">{slide.subtitle}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 items-center">
                    <div className="w-6 h-6 rounded" style={{ background: slide.bg_from }}></div>
                    <span>→</span>
                    <div className="w-6 h-6 rounded" style={{ background: slide.bg_to }}></div>
                  </div>
                </td>
                <td className="px-4 py-3">{slide.sort_order}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${slide.is_active ? "bg-green-900 text-green-400" : "bg-gray-700 text-gray-400"}`}>
                    {slide.is_active ? "Aktif" : "Pasif"}
                  </span>
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => handleEdit(slide)} className="text-blue-500 hover:underline text-xs">Düzenle</button>
                  <button onClick={() => handleDelete(slide.id)} className="text-red-500 hover:underline text-xs">Sil</button>
                </td>
              </tr>
            ))}
            {slides.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">Henüz slide eklenmedi</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
