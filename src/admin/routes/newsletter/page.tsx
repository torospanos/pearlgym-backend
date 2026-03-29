import { defineRouteConfig } from "@medusajs/admin-sdk"
import { useState, useEffect } from "react"

export const config = defineRouteConfig({
  label: "E-posta Aboneleri",
})

type Subscriber = {
  id: string
  email: string
  created_at: string
}

export default function NewsletterPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const fetchSubscribers = async () => {
    setLoading(true)
    const res = await fetch("/admin/newsletter-subscribers", { credentials: "include" })
    const data = await res.json()
    setSubscribers(data.subscribers || [])
    setLoading(false)
  }

  useEffect(() => { fetchSubscribers() }, [])

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase())
  )

  const copyAll = () => {
    const emails = filtered.map((s) => s.email).join("\n")
    navigator.clipboard.writeText(emails)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">E-posta Aboneleri</h1>
          <p className="text-gray-500 text-sm mt-1">Toplam {subscribers.length} abone</p>
        </div>
        <button
          onClick={copyAll}
          className="bg-orange-500 text-white px-5 py-2 rounded font-semibold hover:bg-orange-600 text-sm"
        >
          Tümünü Kopyala
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="E-posta ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-600 rounded px-4 py-2 text-sm w-full max-w-sm bg-transparent"
        />
      </div>

      <div className="rounded-lg border border-gray-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-700">
            <tr>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">#</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">E-posta</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Kayıt Tarihi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-400">
                  Yükleniyor...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-400">
                  {search ? "Sonuç bulunamadı" : "Henüz abone yok"}
                </td>
              </tr>
            ) : (
              filtered.map((sub, i) => (
                <tr key={sub.id} className="border-b border-gray-700">
                  <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                  <td className="px-4 py-3 font-medium">{sub.email}</td>
                  <td className="px-4 py-3 text-gray-400">
                    {new Date(sub.created_at).toLocaleDateString("tr-TR", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
