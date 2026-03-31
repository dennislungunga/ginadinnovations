import { useState, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeft, Search, CheckCircle, Clock, ShoppingBag, Truck, Package, FileText, Phone, ExternalLink } from 'lucide-react'
import { AIChatWidget } from '@/components/AIChatWidget'
import type { Order } from './api.orders'

const STEPS = [
  { key: 'pending', label: 'Order Received', icon: Clock, desc: 'Your order is awaiting admin review' },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle, desc: 'Admin has accepted your order' },
  { key: 'purchased', label: 'Purchased', icon: ShoppingBag, desc: 'Your items have been bought' },
  { key: 'in_transit', label: 'In Transit', icon: Truck, desc: 'Your order is on the way' },
  { key: 'delivered', label: 'Delivered', icon: Package, desc: 'Order successfully delivered' },
]

const STATUS_ORDER = ['pending', 'confirmed', 'purchased', 'in_transit', 'delivered']

function OrderTimeline({ order }: { order: Order }) {
  const [confirming, setConfirming] = useState(false)
  const [confirmed, setConfirmed] = useState(order.status === 'delivered')
  const currentIdx = STATUS_ORDER.indexOf(order.status)

  const confirmDelivered = async () => {
    setConfirming(true)
    try {
      await fetch(`/api/orders/${order.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'delivered' }),
      })
      setConfirmed(true)
    } catch {}
    setConfirming(false)
  }

  if (order.status === 'declined') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
        <h3 className="font-syne font-bold text-red-800 mb-2">Order Declined</h3>
        <p className="text-sm text-red-600">
          {order.declinedReason || 'Your order was declined by the admin. Please contact support or place a new order.'}
        </p>
        <Link
          to="/new-order"
          className="mt-4 inline-block bg-brand-red text-white rounded-xl px-4 py-2 text-sm font-semibold"
        >
          Place New Order
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
      <h3 className="font-syne font-bold text-gray-900 mb-4">Order Progress</h3>

      <div className="space-y-0">
        {STEPS.map((step, idx) => {
          const isCompleted = idx <= currentIdx
          const isCurrent = idx === currentIdx
          const Icon = step.icon

          return (
            <div key={step.key} className="flex gap-4">
              {/* Timeline line */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all ${
                    isCompleted
                      ? 'bg-brand-red border-brand-red'
                      : 'bg-gray-100 border-gray-200'
                  } ${isCurrent ? 'ring-4 ring-brand-red-light' : ''}`}
                >
                  <Icon className={`w-4 h-4 ${isCompleted ? 'text-white' : 'text-gray-400'}`} />
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`w-0.5 h-8 my-1 ${idx < currentIdx ? 'bg-brand-red' : 'bg-gray-200'}`} />
                )}
              </div>

              {/* Content */}
              <div className="pb-6 pt-1.5 flex-1">
                <p className={`font-semibold text-sm ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                  {step.label}
                  {isCurrent && <span className="ml-2 text-xs bg-brand-red text-white px-2 py-0.5 rounded-full">Current</span>}
                </p>
                <p className={`text-xs mt-0.5 ${isCompleted ? 'text-gray-500' : 'text-gray-300'}`}>
                  {step.desc}
                </p>
                {/* Extra info for in_transit */}
                {step.key === 'in_transit' && isCompleted && order.busPlate && (
                  <div className="mt-2 bg-orange-50 rounded-lg p-2.5 space-y-1">
                    {order.busPlate && (
                      <p className="text-xs text-orange-700">
                        <span className="font-semibold">Bus/Vehicle:</span> {order.busPlate}
                      </p>
                    )}
                    {order.driverPhone && (
                      <a
                        href={`tel:${order.driverPhone}`}
                        className="text-xs text-orange-700 flex items-center gap-1 hover:text-orange-900"
                      >
                        <Phone className="w-3 h-3" />
                        <span className="font-semibold">Driver:</span> {order.driverPhone}
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Receipt */}
      {order.receiptUrl && (
        <div className="mt-2 pt-4 border-t border-gray-100">
          <a
            href={order.receiptUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-brand-red font-semibold hover:text-brand-red-dark"
          >
            <FileText className="w-4 h-4" />
            View Receipt
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {/* Confirm received button */}
      {order.status === 'in_transit' && !confirmed && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <button
            onClick={confirmDelivered}
            disabled={confirming}
            className="w-full bg-green-600 text-white rounded-xl py-3 font-semibold text-sm hover:bg-green-700 transition-colors disabled:opacity-60"
          >
            {confirming ? 'Confirming...' : '✅ Confirm I Received My Order'}
          </button>
        </div>
      )}
      {confirmed && order.status !== 'delivered' && (
        <div className="mt-4 pt-4 border-t border-gray-100 text-center">
          <p className="text-green-600 text-sm font-semibold">✅ Delivery confirmed! Thank you.</p>
        </div>
      )}
    </div>
  )
}

function Track() {
  const [phone, setPhone] = useState('')
  const [searchPhone, setSearchPhone] = useState('')
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('tamanga_user')
    if (stored) {
      const user = JSON.parse(stored)
      setPhone(user.phone || '')
      // Auto-load orders if phone is known
      if (user.phone) {
        setSearchPhone(user.phone)
        loadOrders(user.phone)
      }
    }
  }, [])

  const loadOrders = async (p: string) => {
    setLoading(true)
    setSearched(true)
    try {
      const res = await fetch(`/api/orders?phone=${encodeURIComponent(p)}`)
      const data = await res.json()
      setOrders(data.orders || [])
    } catch {}
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3 sticky top-0 z-10">
        <Link to="/" className="p-2 rounded-xl hover:bg-gray-100">
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <h1 className="font-syne font-bold text-lg text-gray-900">Track Orders</h1>
      </div>

      <div className="px-4 py-5 space-y-4 max-w-lg mx-auto">
        {/* Search */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Search by Phone Number</p>
          <div className="flex gap-2">
            <input
              type="tel"
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-red"
              placeholder="Enter your phone number"
              value={searchPhone}
              onChange={e => setSearchPhone(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && loadOrders(searchPhone)}
            />
            <button
              onClick={() => loadOrders(searchPhone)}
              className="bg-brand-red text-white rounded-xl px-4 py-2.5 hover:bg-brand-red-dark transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-10">
            <div className="w-7 h-7 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!loading && searched && orders.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <Package className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No orders found for this number.</p>
            <Link to="/new-order" className="mt-3 inline-block text-brand-red text-sm font-semibold hover:underline">
              Place your first order →
            </Link>
          </div>
        )}

        {orders.map(order => (
          <div key={order.id} className="space-y-3">
            {/* Order header */}
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-syne font-bold text-gray-900 text-sm">{order.itemDescription.substring(0, 50)}{order.itemDescription.length > 50 ? '...' : ''}</p>
                  <p className="text-xs text-gray-500 mt-0.5 font-mono">{order.id}</p>
                </div>
                <span className="text-xs bg-brand-yellow-light text-brand-yellow-dark font-semibold px-2.5 py-1 rounded-full">
                  K{order.budget}
                </span>
              </div>
              <div className="mt-2 text-xs text-gray-400">
                {new Date(order.createdAt).toLocaleDateString('en-ZM', {
                  day: 'numeric', month: 'long', year: 'numeric'
                })}
                {' · '}{order.shopPreference}
              </div>
            </div>
            <OrderTimeline order={order} />
          </div>
        ))}
      </div>

      <AIChatWidget context="track" />
    </div>
  )
}

export const Route = createFileRoute('/track')({
  component: Track,
})
