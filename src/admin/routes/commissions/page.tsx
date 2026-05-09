import { defineRouteConfig } from "@medusajs/admin-sdk"
import { useState, useEffect } from "react"

export const config = defineRouteConfig({
  label: "Komisyon Raporu",
})

type Commission = {
  id: string
  vendor_id: string
  vendor_name: string
  order_id: string
  product_id: string
  product_title: string
  item_total: number
  commission_rate: number
  commission_amount: number
  currency_code: string
  status: "pending" | "paid"
  created_at: string
}

type Summary = {
  total: number
  pending: number
  paid: number
  count: number
}

type Vendor = { id: string; name: string }

const fmt = (amount: number, currency: string) => {
  const val = amount / 100
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(val)
}

export default function CommissionsPage() {
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [summary, setSummary] = useState<Summary>({ total: 0, pending: 0, paid: 0, count: 0 })
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [filterVendor, setFilterVendor] = useState("")
  const [filterStatus, setFilterStatus] = useState("")
  const [loading, setLoading] = useState(true)

  const fetchCommissions = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filterVendor) params.set("vendor_id", filterVendor)
    if (filterStatus) params.set("status", filterStatus)

    const res = await fetch(`/admin/commissions?${params}`, { credentials: "include" })
    const data = await res.json()
    setCommissions(data.commissions || [])
    setSummary(data.summary || { total: 0, pending: 0, paid: 0, count: 0 })
    setLoading(false)
  }

  const fetchVendors = async () => {
    const res = await fetch("/admin/vendors", { credentials: "include" })
    const data = await res.json()
    setVendors(data.vendors || [])
  }

  useEffect(() => { fetchVendors() }, [])
  useEffect(() => { fetchCommissions() }, [filterVendor, filterStatus])

  const handlePay = async (id: string) => {
    await fetch(`/admin/commissions/${id}/pay`, { method: "POST", credentials: "include" })
    fetchCommissions()
  }

  const defaultCurrency = commissions[0]?.currency_code || "try"

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Komisyon Raporu</h1>

      {/* Özet Kartlar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Toplam Komisyon", value: fmt(summary.total, defaultCurrency), color: "text-orange-400" },
          { label: "Bekleyen", value: fmt(summary.pending, defaultCurrency), color: "text-yellow-400" },
          { label: "Ödenen", value: fmt(summary.paid, defaultCurrency), color: "text-green-400" },
          { label: "Kayıt Sayısı", value: summary.count.toString(), color: "text-blue-400" },
        ].map((card) => (
          <div key={card.label} className="border border-gray-700 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">{card.label}</p>
            <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Filtreler */}
      <div className="flex gap-3 mb-6">
        <select
          value={filterVendor}
          onChange={(e) => setFilterVendor(e.target.value)}
          className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent"
        >
          <option value="">Tüm Satıcılar</option>
          {vendors.map((v) => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-gray-600 rounded px-3 py-2 text-sm bg-transparent"
        >
          <option value="">Tüm Durumlar</option>
          <option value="pending">Bekleyen</option>
          <option value="paid">Ödenen</option>
        </select>
        <button
          onClick={() => { setFilterVendor(""); setFilterStatus("") }}
          className="border border-gray-600 text-gray-400 px-3 py-2 rounded text-sm hover:text-white"
        >
          Temizle
        </button>
      </div>

      {/* Tablo */}
      <div className="border border-gray-700 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-700">
            <tr>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Tarih</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Satıcı</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Ürün</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Sipariş</th>
              <th className="text-right px-4 py-3 text-gray-400 font-medium">Tutar</th>
              <th className="text-right px-4 py-3 text-gray-400 font-medium">Oran</th>
              <th className="text-right px-4 py-3 text-gray-400 font-medium">Komisyon</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">Durum</th>
              <th className="text-left px-4 py-3 text-gray-400 font-medium">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">Yükleniyor...</td></tr>
            ) : commissions.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400">Henüz komisyon kaydı yok. Sipariş verilince otomatik oluşacak.</td></tr>
            ) : (
              commissions.map((c) => (
                <tr key={c.id} className="border-b border-gray-700 hover:bg-gray-800/30">
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {new Date(c.created_at).toLocaleDateString("tr-TR")}
                  </td>
                  <td className="px-4 py-3 font-medium">{c.vendor_name}</td>
                  <td className="px-4 py-3 text-gray-300 max-w-[160px] truncate">{c.product_title}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-400">{c.order_id.slice(-8)}</td>
                  <td className="px-4 py-3 text-right">{fmt(c.item_total, c.currency_code)}</td>
                  <td className="px-4 py-3 text-right text-gray-400">%{c.commission_rate}</td>
                  <td className="px-4 py-3 text-right font-semibold text-orange-400">
                    {fmt(c.commission_amount, c.currency_code)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      c.status === "paid"
                        ? "bg-green-900 text-green-400"
                        : "bg-yellow-900 text-yellow-300"
                    }`}>
                      {c.status === "paid" ? "Ödendi" : "Bekliyor"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {c.status === "pending" && (
                      <button
                        onClick={() => handlePay(c.id)}
                        className="text-green-400 hover:underline text-xs"
                      >
                        Ödendi İşaretle
                      </button>
                    )}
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
