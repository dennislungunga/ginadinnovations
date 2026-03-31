import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { ChevronLeft, Upload, Bot, Sparkles, AlertCircle } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { AIChatWidget } from '@/components/AIChatWidget'

const CATEGORIES = [
  'Groceries & Food',
  'Electronics',
  'Clothing & Accessories',
  'Medicine & Health',
  'Beauty & Personal Care',
  'Home & Kitchen',
  'Books & Stationery',
  'Hardware & Tools',
  'Baby & Kids',
  'Sports & Fitness',
  'Other',
]

const SHOPS = [
  'Any / Best Price',
  'Shoprite',
  'Pick n Pay',
  'Game',
  'Spar',
  'Clicks',
  'Edgars',
  'Foschini',
  'Jet',
  'Woolworths',
  'Other (specify in description)',
]

const LOCATIONS = [
  'Lusaka CBD',
  'Kabulonga',
  'Woodlands',
  'Chilenje',
  'Kalingalinga',
  'Matero',
  'Chelston',
  'Libala',
  'Emmasdale',
  'Roma',
  'Olympia',
  'Northmead',
  'Thornpark',
  'Ibex Hill',
  'Other',
]

interface FormData {
  customerName: string
  phone: string
  nrcNumber: string
  itemDescription: string
  category: string
  prescriptionUrl: string
  budget: string
  shopPreference: string
  deliveryDestination: string
  location: string
}

function NewOrder() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState<FormData>(() => {
    const stored = localStorage.getItem('tamanga_user')
    const user = stored ? JSON.parse(stored) : {}
    return {
      customerName: user.name || '',
      phone: user.phone || '',
      nrcNumber: '',
      itemDescription: '',
      category: '',
      prescriptionUrl: '',
      budget: '',
      shopPreference: 'Any / Best Price',
      deliveryDestination: '',
      location: '',
    }
  })

  const set = (key: keyof FormData, val: string) => setForm(f => ({ ...f, [key]: val }))

  const handleSubmit = async () => {
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('Failed to submit order')
      const data = await res.json()
      navigate({ to: '/track', search: { orderId: data.order.id } as any })
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  const inputCls = 'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-red bg-white'
  const labelCls = 'block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide'
  const selectCls = `${inputCls} appearance-none`

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-3 sticky top-0 z-10">
        <Link to="/" className="p-2 rounded-xl hover:bg-gray-100">
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="font-syne font-bold text-lg text-gray-900">New Order</h1>
          <p className="text-xs text-gray-500">Step {step} of 3</p>
        </div>
        <div className="ml-auto flex gap-1">
          {[1, 2, 3].map(s => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all ${
                s <= step ? 'bg-brand-red w-6' : 'bg-gray-200 w-4'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="px-4 py-5 space-y-4 max-w-lg mx-auto">
        {step === 1 && (
          <>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-4">
              <h2 className="font-syne font-bold text-gray-900">Your Details</h2>
              <div>
                <label className={labelCls}>Full Name *</label>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="John Banda"
                  value={form.customerName}
                  onChange={e => set('customerName', e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>Phone Number *</label>
                <input
                  type="tel"
                  className={inputCls}
                  placeholder="0977 000 000"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value)}
                />
              </div>
              <div>
                <label className={labelCls}>NRC Number *</label>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="123456/10/1"
                  value={form.nrcNumber}
                  onChange={e => set('nrcNumber', e.target.value)}
                />
                <p className="text-xs text-gray-400 mt-1">Required for identity verification</p>
              </div>
            </div>

            <button
              onClick={() => {
                if (!form.customerName || !form.phone || !form.nrcNumber) {
                  setError('Please fill in all required fields')
                  return
                }
                setError('')
                setStep(2)
              }}
              className="w-full bg-brand-red text-white rounded-xl py-4 font-semibold hover:bg-brand-red-dark transition-colors"
            >
              Continue
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-4">
              <h2 className="font-syne font-bold text-gray-900">Order Details</h2>

              <div>
                <label className={labelCls}>Category *</label>
                <select
                  className={selectCls}
                  value={form.category}
                  onChange={e => set('category', e.target.value)}
                >
                  <option value="">Select a category...</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {form.category === 'Medicine & Health' && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-blue-800 mb-2">Prescription Required</p>
                      <p className="text-xs text-blue-600 mb-3">
                        For prescription medicines, please provide a link to your prescription document.
                      </p>
                      <label className={labelCls}>Prescription URL / Link</label>
                      <input
                        type="url"
                        className={inputCls}
                        placeholder="https://drive.google.com/..."
                        value={form.prescriptionUrl}
                        onChange={e => set('prescriptionUrl', e.target.value)}
                      />
                      <p className="text-xs text-blue-500 mt-1">Upload to Google Drive or Dropbox and paste the link</p>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className={labelCls}>Item Description *</label>
                  <span className="text-xs text-brand-red flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> AI can help
                  </span>
                </div>
                <textarea
                  className={`${inputCls} h-28 resize-none`}
                  placeholder="Be specific: brand, size, color, quantity, any special requirements..."
                  value={form.itemDescription}
                  onChange={e => set('itemDescription', e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>Budget (ZMW) *</label>
                <input
                  type="number"
                  className={inputCls}
                  placeholder="e.g. 500"
                  value={form.budget}
                  onChange={e => set('budget', e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>Preferred Shop</label>
                <select
                  className={selectCls}
                  value={form.shopPreference}
                  onChange={e => set('shopPreference', e.target.value)}
                >
                  {SHOPS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 border border-gray-200 text-gray-700 rounded-xl py-4 font-semibold hover:bg-gray-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => {
                  if (!form.category || !form.itemDescription || !form.budget) {
                    setError('Please fill in all required fields')
                    return
                  }
                  setError('')
                  setStep(3)
                }}
                className="flex-1 bg-brand-red text-white rounded-xl py-4 font-semibold hover:bg-brand-red-dark transition-colors"
              >
                Continue
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-4">
              <h2 className="font-syne font-bold text-gray-900">Delivery Details</h2>

              <div>
                <label className={labelCls}>Delivery Address *</label>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="e.g. Plot 45 Lagos Road, Kabulonga"
                  value={form.deliveryDestination}
                  onChange={e => set('deliveryDestination', e.target.value)}
                />
              </div>

              <div>
                <label className={labelCls}>Area / Location *</label>
                <select
                  className={selectCls}
                  value={form.location}
                  onChange={e => set('location', e.target.value)}
                >
                  <option value="">Select your area...</option>
                  {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>

            {/* Order summary */}
            <div className="bg-brand-yellow-light rounded-2xl p-4 border border-brand-yellow space-y-2">
              <h3 className="font-syne font-bold text-gray-900 text-sm">Order Summary</h3>
              <div className="text-xs text-gray-700 space-y-1">
                <p><span className="font-medium">Item:</span> {form.itemDescription.substring(0, 60)}{form.itemDescription.length > 60 ? '...' : ''}</p>
                <p><span className="font-medium">Category:</span> {form.category}</p>
                <p><span className="font-medium">Budget:</span> K{form.budget}</p>
                <p><span className="font-medium">Shop:</span> {form.shopPreference}</p>
                <p><span className="font-medium">Deliver to:</span> {form.deliveryDestination}</p>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 border border-gray-200 text-gray-700 rounded-xl py-4 font-semibold hover:bg-gray-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => {
                  if (!form.deliveryDestination || !form.location) {
                    setError('Please fill in delivery details')
                    return
                  }
                  setError('')
                  handleSubmit()
                }}
                disabled={submitting}
                className="flex-1 bg-brand-red text-white rounded-xl py-4 font-semibold hover:bg-brand-red-dark transition-colors disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Place Order 🛍️'}
              </button>
            </div>
          </>
        )}

        {error && step < 3 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 flex gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            {error}
          </div>
        )}
      </div>

      <AIChatWidget context="new-order" />
    </div>
  )
}

export const Route = createFileRoute('/new-order')({
  component: NewOrder,
})
