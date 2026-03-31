import { useState, useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  ShieldCheck, Clock, CheckCircle, X, ChevronDown, ChevronUp,
  Truck, Package, AlertCircle, RefreshCw, FileText
} from 'lucide-react'
import { AIChatWidget } from '@/components/AIChatWidget'
import type { Order } from './api.orders'

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  purchased: 'Purchased',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  declined: 'Declined',
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  purchased: 'bg-purple-100 text-purple-800',
  in_transit: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  declined: 'bg-red-100 text-red-800',
}

function OrderAdminCard({ order, onUpdate }: { order: Order; onUpdate: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [fields, setFields] = useState({
    busPlate: order.busPlate || '',
    driverPhone: order.driverPhone || '',
    receiptUrl: order.receiptUrl || '',
    adminNotes: order.adminNotes || '',
    declinedReason: order.declinedReason || '',
  })

  const updateOrder = async (updates: Partial<Order>) => {
    setSaving(true)
    try {
      await fetch(`/api/orders/${order.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      onUpdate()
    } catch {}
    setSaving(false)
  }

  const updateStatus = (status: Order['status']) => {
    const extra: Partial<Order> = { status }
    if (status === 'in_transit') {
      extra.busPlate = fields.busPlate
      extra.driverPhone = fields.driverPhone
    }
    if (status === 'purchased') {
      extra.receiptUrl = fields.receiptUrl
    }
    updateOrder(extra)
  }

  const decline = () => {
    if (!fields.declinedReason) {
      alert('Please enter a reason for declining')
      return
    }
    updateOrder({ status: 'declined', declinedReason: fields.declinedReason })
  }

  const saveNotes = () => {
    updateOrder({
      busPlate: fields.busPlate,
      driverPhone: fields.driverPhone,
      receiptUrl: fields.receiptUrl,
      adminNotes: fields.adminNotes,
    })
  }

  const inputCls = 'w-full border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-red bg-gray-50'
  const labelCls = 'block text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1'

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Card header */}
      <div
        className="p-4 flex items-start gap-3 cursor-pointer hover:bg-gray-50"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status]}`}>
              {STATUS_LABELS[order.status]}
            </span>
            <span className="text-[10px] font-mono text-gray-400">{order.id}</span>
          </div>
          <p className="font-syne font-bold text-gray-900 text-sm mt-1 leading-tight">
            {order.itemDescription.substring(0, 60)}{order.itemDescription.length > 60 ? '...' : ''}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {order.customerName} · {order.phone} · K{order.budget}
          </p>
          <p className="text-xs text-gray-400">
            {order.category} · {order.shopPreference}
          </p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" /> : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" />}
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-50 space-y-4 pt-4">
          {/* Full order details */}
          <div className="bg-gray-50 rounded-xl p-3 space-y-1.5 text-xs text-gray-700">
            <p><span className="font-semibold">NRC:</span> {order.nrcNumber}</p>
            <p><span className="font-semibold">Deliver to:</span> {order.deliveryDestination}</p>
            <p><span className="font-semibold">Area:</span> {order.location}</p>
            <p><span className="font-semibold">Full description:</span> {order.itemDescription}</p>
            {order.prescriptionUrl && (
              <a
                href={order.prescriptionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-brand-red font-semibold"
              >
                <FileText className="w-3 h-3" /> View Prescription
              </a>
            )}
            <p><span className="font-semibold">Submitted:</span> {new Date(order.createdAt).toLocaleString()}</p>
          </div>

          {/* Action buttons by status */}
          {order.status === 'pending' && (
            <div className="space-y-2">
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Actions</p>
              <div className="flex gap-2">
                <button
                  onClick={() => updateStatus('confirmed')}
                  disabled={saving}
                  className="flex-1 bg-blue-600 text-white rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-blue-700 disabled:opacity-60"
                >
                  <CheckCircle className="w-4 h-4" />
                  Confirm
                </button>
                <button
                  onClick={decline}
                  disabled={saving}
                  className="flex-1 bg-red-500 text-white rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-red-600 disabled:opacity-60"
                >
                  <X className="w-4 h-4" />
                  Decline
                </button>
              </div>
              <div>
                <label className={labelCls}>Decline Reason (required if declining)</label>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="e.g. Item out of stock, budget too low..."
                  value={fields.declinedReason}
                  onChange={e => setFields(f => ({ ...f, declinedReason: e.target.value }))}
                />
              </div>
            </div>
          )}

          {order.status === 'confirmed' && (
            <div>
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-2">Update Status</p>
              <div className="space-y-2">
                <div>
                  <label className={labelCls}>Receipt URL (after purchase)</label>
                  <input type="url" className={inputCls} placeholder="https://..." value={fields.receiptUrl} onChange={e => setFields(f => ({ ...f, receiptUrl: e.target.value }))} />
                </div>
                <button
                  onClick={() => updateStatus('purchased')}
                  disabled={saving}
                  className="w-full bg-purple-600 text-white rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-purple-700 disabled:opacity-60"
                >
                  <Package className="w-4 h-4" />
                  Mark as Purchased
                </button>
              </div>
            </div>
          )}

          {order.status === 'purchased' && (
            <div>
              <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-2">Dispatch Details</p>
              <div className="space-y-2">
                <div>
                  <label className={labelCls}>Bus / Vehicle Plate</label>
                  <input type="text" className={inputCls} placeholder="e.g. ABX 1234" value={fields.busPlate} onChange={e => setFields(f => ({ ...f, busPlate: e.target.value }))} />
                </div>
                <div>
                  <label className={labelCls}>Driver Phone</label>
                  <input type="tel" className={inputCls} placeholder="0977 000 000" value={fields.driverPhone} onChange={e => setFields(f => ({ ...f, driverPhone: e.target.value }))} />
                </div>
                <button
                  onClick={() => updateStatus('in_transit')}
                  disabled={saving}
                  className="w-full bg-orange-500 text-white rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-orange-600 disabled:opacity-60"
                >
                  <Truck className="w-4 h-4" />
                  Mark as In Transit
                </button>
              </div>
            </div>
          )}

          {order.status === 'in_transit' && (
            <div className="flex gap-2">
              <button
                onClick={() => updateStatus('delivered')}
                disabled={saving}
                className="flex-1 bg-green-600 text-white rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-green-700 disabled:opacity-60"
              >
                <CheckCircle className="w-4 h-4" />
                Mark Delivered
              </button>
            </div>
          )}

          {/* Admin notes */}
          <div>
            <label className={labelCls}>Admin Notes</label>
            <textarea
              className={`${inputCls} h-16 resize-none`}
              placeholder="Internal notes..."
              value={fields.adminNotes}
              onChange={e => setFields(f => ({ ...f, adminNotes: e.target.value }))}
            />
          </div>
          <button
            onClick={saveNotes}
            disabled={saving}
            className="w-full border border-gray-200 text-gray-700 rounded-xl py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}
    </div>
  )
}

const FILTER_OPTIONS = ['All', 'pending', 'confirmed', 'purchased', 'in_transit', 'delivered', 'declined']

function Admin() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')

  const loadOrders = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/orders')
      const data = await res.json()
      setOrders(data.orders || [])
    } catch {}
    setLoading(false)
  }

  useEffect(() => { loadOrders() }, [])

  const filtered = orders.filter(o => {
    const matchFilter = filter === 'All' || o.status === filter
    const matchSearch = !search ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.phone.includes(search) ||
      o.id.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  const pendingCount = orders.filter(o => o.status === 'pending').length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 px-5 pt-12 pb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-brand-yellow" />
            <div>
              <h1 className="text-xl font-bold text-white font-syne">Admin Panel</h1>
              <p className="text-gray-400 text-xs">Tamanga Order Management</p>
            </div>
          </div>
          <button
            onClick={loadOrders}
            className="p-2 bg-white/10 rounded-xl text-white hover:bg-white/20 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total', count: orders.length, color: 'bg-white/10' },
            { label: 'Pending', count: pendingCount, color: pendingCount > 0 ? 'bg-brand-yellow/20' : 'bg-white/10' },
            { label: 'Active', count: orders.filter(o => ['confirmed', 'purchased', 'in_transit'].includes(o.status)).length, color: 'bg-blue-500/20' },
          ].map(stat => (
            <div key={stat.label} className={`${stat.color} rounded-xl p-3 text-center`}>
              <p className="text-2xl font-bold text-white font-syne">{stat.count}</p>
              <p className="text-gray-400 text-xs">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 py-4 max-w-lg mx-auto space-y-4">
        {/* Search */}
        <input
          type="text"
          placeholder="Search by name, phone, or order ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-red"
        />

        {/* Filter tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTER_OPTIONS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 transition-colors capitalize ${
                filter === f
                  ? 'bg-gray-900 text-white'
                  : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              {f === 'in_transit' ? 'In Transit' : f}
              {f === 'pending' && pendingCount > 0 && (
                <span className="ml-1 bg-brand-yellow text-gray-900 rounded-full px-1.5 py-0.5 text-[10px] font-bold">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-10">
            <div className="w-7 h-7 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No orders found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(order => (
              <OrderAdminCard key={order.id} order={order} onUpdate={loadOrders} />
            ))}
          </div>
        )}
      </div>

      <AIChatWidget context="admin" />
    </div>
  )
}

export const Route = createFileRoute('/admin')({
  component: Admin,
})
