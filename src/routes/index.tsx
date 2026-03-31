import { useState, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ShoppingBag, Plus, Clock, CheckCircle, Truck, Package, Star, ChevronRight, Bell } from 'lucide-react'
import { AIChatWidget } from '@/components/AIChatWidget'
import type { Order } from './api.orders'

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  purchased: { label: 'Purchased', color: 'bg-purple-100 text-purple-800', icon: ShoppingBag },
  in_transit: { label: 'In Transit', color: 'bg-orange-100 text-orange-800', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: Package },
  declined: { label: 'Declined', color: 'bg-red-100 text-red-800', icon: Bell },
}

function OrderCard({ order }: { order: Order }) {
  const cfg = STATUS_CONFIG[order.status]
  const Icon = cfg.icon
  return (
    <Link to="/track" className="block bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm truncate">{order.itemDescription}</p>
          <p className="text-xs text-gray-500 mt-0.5">{order.id}</p>
        </div>
        <span className={`ml-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.color} flex-shrink-0`}>
          <Icon className="w-3 h-3" />
          {cfg.label}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">{order.category} · K{order.budget}</span>
        <ChevronRight className="w-4 h-4 text-gray-300" />
      </div>
      {/* Progress bar */}
      <div className="mt-3">
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-red rounded-full transition-all"
            style={{
              width: order.status === 'pending' ? '10%'
                : order.status === 'confirmed' ? '30%'
                : order.status === 'purchased' ? '55%'
                : order.status === 'in_transit' ? '80%'
                : order.status === 'delivered' ? '100%'
                : '0%',
            }}
          />
        </div>
      </div>
    </Link>
  )
}

function Home() {
  const [userName, setUserName] = useState('')
  const [userPhone, setUserPhone] = useState('')
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [nameInput, setNameInput] = useState('')

  useEffect(() => {
    const stored = localStorage.getItem('tamanga_user')
    if (stored) {
      const user = JSON.parse(stored)
      setUserName(user.name)
      setUserPhone(user.phone)
    }
  }, [])

  useEffect(() => {
    if (userPhone) {
      setLoading(true)
      fetch(`/api/orders?phone=${encodeURIComponent(userPhone)}`)
        .then(r => r.json())
        .then(d => setOrders(d.orders || []))
        .catch(() => {})
        .finally(() => setLoading(false))
    }
  }, [userPhone])

  const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'declined')

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  if (!userName) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-brand-red to-brand-red-dark flex flex-col items-center justify-center px-6">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <ShoppingBag className="w-10 h-10 text-brand-red" />
          </div>
          <h1 className="text-3xl font-bold text-white font-syne">Tamanga</h1>
          <p className="text-white/80 mt-1 text-sm">Your personal shopper in Lusaka</p>
        </div>
        <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl">
          <h2 className="font-syne font-bold text-lg text-gray-900 mb-4">Welcome! What's your name?</h2>
          <input
            type="text"
            placeholder="Enter your name"
            value={nameInput}
            onChange={e => setNameInput(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-red mb-3"
          />
          <input
            type="tel"
            placeholder="Phone number (e.g. 0977...)"
            onBlur={e => {
              if (nameInput && e.target.value) {
                const user = { name: nameInput, phone: e.target.value }
                localStorage.setItem('tamanga_user', JSON.stringify(user))
                setUserName(nameInput)
                setUserPhone(e.target.value)
              }
            }}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-red mb-4"
          />
          <button
            onClick={() => {
              const phoneEl = document.querySelector('input[type=tel]') as HTMLInputElement
              if (nameInput && phoneEl?.value) {
                const user = { name: nameInput, phone: phoneEl.value }
                localStorage.setItem('tamanga_user', JSON.stringify(user))
                setUserName(nameInput)
                setUserPhone(phoneEl.value)
              }
            }}
            className="w-full bg-brand-red text-white rounded-xl py-3 font-semibold text-sm hover:bg-brand-red-dark transition-colors"
          >
            Get Started
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-brand-red to-brand-red-dark px-5 pt-12 pb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-sm">{greeting},</p>
            <h1 className="text-2xl font-bold text-white font-syne">{userName} 👋</h1>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-white" />
          </div>
        </div>

        {/* Quick stats */}
        <div className="mt-5 bg-white/15 rounded-2xl p-4 flex items-center justify-between">
          <div className="text-center">
            <p className="text-2xl font-bold text-white font-syne">{orders.length}</p>
            <p className="text-white/70 text-xs">Total Orders</p>
          </div>
          <div className="w-px h-10 bg-white/20" />
          <div className="text-center">
            <p className="text-2xl font-bold text-white font-syne">{activeOrders.length}</p>
            <p className="text-white/70 text-xs">Active</p>
          </div>
          <div className="w-px h-10 bg-white/20" />
          <div className="text-center">
            <p className="text-2xl font-bold text-white font-syne">
              {orders.filter(o => o.status === 'delivered').length}
            </p>
            <p className="text-white/70 text-xs">Delivered</p>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-5 pb-6">
        {/* New order CTA */}
        <Link
          to="/new-order"
          className="flex items-center gap-4 bg-brand-yellow rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
            <Plus className="w-6 h-6 text-brand-yellow-dark" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-gray-900 font-syne">Place New Order</p>
            <p className="text-sm text-gray-600">We'll shop it for you in Lusaka</p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </Link>

        {/* Active orders */}
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
          </div>
        ) : activeOrders.length > 0 ? (
          <div>
            <h2 className="font-syne font-bold text-gray-900 mb-3 px-1">Active Orders</h2>
            <div className="space-y-3">
              {activeOrders.map(order => <OrderCard key={order.id} order={order} />)}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-6 text-center border border-gray-100">
            <ShoppingBag className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No active orders yet.</p>
            <p className="text-gray-400 text-xs mt-1">Place your first order above!</p>
          </div>
        )}

        {/* Why Tamanga */}
        <div>
          <h2 className="font-syne font-bold text-gray-900 mb-3 px-1">Why Tamanga?</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: '🛒', title: 'We Shop', desc: 'From top Lusaka stores' },
              { icon: '🚀', title: 'Fast Delivery', desc: 'Same or next day' },
              { icon: '🔒', title: 'Trusted', desc: 'Verified runners' },
              { icon: '⭐', title: 'Quality', desc: 'Satisfaction guaranteed' },
            ].map(item => (
              <div key={item.title} className="bg-white rounded-2xl p-4 border border-gray-100">
                <span className="text-2xl">{item.icon}</span>
                <p className="font-semibold text-gray-900 text-sm mt-1 font-syne">{item.title}</p>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AIChatWidget context="home" />
    </div>
  )
}

export const Route = createFileRoute('/')({
  component: Home,
})
