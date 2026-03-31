import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { MapPin, Star, Search, ChevronRight } from 'lucide-react'
import { AIChatWidget } from '@/components/AIChatWidget'

const SHOP_CATEGORIES = ['All', 'Groceries', 'Electronics', 'Fashion', 'Pharmacy', 'Department']

interface Shop {
  name: string
  category: string
  location: string
  rating: number
  tags: string[]
  emoji: string
  note?: string
}

const SHOPS: Shop[] = [
  {
    name: 'Shoprite Manda Hill',
    category: 'Groceries',
    location: 'Manda Hill Shopping Centre',
    rating: 4.7,
    tags: ['Groceries', 'Household', 'Fresh Produce'],
    emoji: '🛒',
    note: 'Largest selection in Lusaka',
  },
  {
    name: 'Pick n Pay',
    category: 'Groceries',
    location: 'East Park Mall',
    rating: 4.5,
    tags: ['Groceries', 'Bakery', 'Deli'],
    emoji: '🥦',
  },
  {
    name: 'Game Store',
    category: 'Electronics',
    location: 'Levy Junction',
    rating: 4.3,
    tags: ['Electronics', 'Appliances', 'Furniture'],
    emoji: '🖥️',
    note: 'Best for electronics & appliances',
  },
  {
    name: 'Clicks Pharmacy',
    category: 'Pharmacy',
    location: 'Manda Hill',
    rating: 4.6,
    tags: ['Medicines', 'Beauty', 'Health'],
    emoji: '💊',
    note: 'Prescription & OTC medicines',
  },
  {
    name: 'Edgars',
    category: 'Fashion',
    location: 'Manda Hill',
    rating: 4.2,
    tags: ['Clothing', 'Shoes', 'Accessories'],
    emoji: '👗',
  },
  {
    name: 'Foschini',
    category: 'Fashion',
    location: 'Arcades Shopping Centre',
    rating: 4.1,
    tags: ['Fashion', 'Accessories', 'Beauty'],
    emoji: '👜',
  },
  {
    name: 'Woolworths',
    category: 'Department',
    location: 'East Park Mall',
    rating: 4.8,
    tags: ['Premium Groceries', 'Fashion', 'Home'],
    emoji: '⭐',
    note: 'Premium quality products',
  },
  {
    name: 'Spar Express',
    category: 'Groceries',
    location: 'Multiple locations',
    rating: 4.0,
    tags: ['Groceries', 'Quick Shop', 'Snacks'],
    emoji: '🏪',
  },
  {
    name: 'Jet Stores',
    category: 'Fashion',
    location: 'Levy Junction',
    rating: 4.0,
    tags: ['Affordable Fashion', 'Kids', 'Basics'],
    emoji: '👕',
    note: 'Great value clothing',
  },
  {
    name: 'Zambia Medicines',
    category: 'Pharmacy',
    location: 'CBD & various',
    rating: 4.2,
    tags: ['Medicines', 'Medical Supplies'],
    emoji: '🏥',
  },
]

function ShopCard({ shop }: { shop: Shop }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 border border-gray-100">
          {shop.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="font-syne font-bold text-gray-900 text-sm leading-tight">{shop.name}</p>
            <div className="flex items-center gap-0.5 flex-shrink-0">
              <Star className="w-3.5 h-3.5 text-brand-yellow fill-brand-yellow" />
              <span className="text-xs font-semibold text-gray-700">{shop.rating}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3 text-gray-400" />
            <p className="text-xs text-gray-500 truncate">{shop.location}</p>
          </div>
          {shop.note && (
            <p className="text-xs text-brand-red mt-1 font-medium">{shop.note}</p>
          )}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {shop.tags.map(tag => (
              <span key={tag} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function Shops() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = SHOPS.filter(shop => {
    const matchesCategory = activeCategory === 'All' || shop.category === activeCategory
    const matchesSearch = !searchQuery ||
      shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shop.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-brand-red to-brand-red-dark px-5 pt-12 pb-6">
        <h1 className="text-2xl font-bold text-white font-syne mb-1">Lusaka Shops</h1>
        <p className="text-white/70 text-sm">Trusted stores we shop from for you</p>

        <div className="mt-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search shops or products..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none"
          />
        </div>
      </div>

      <div className="px-4 py-4 max-w-lg mx-auto space-y-4">
        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {SHOP_CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 transition-colors ${
                activeCategory === cat
                  ? 'bg-brand-red text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-red hover:text-brand-red'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results count */}
        <p className="text-xs text-gray-500 px-1">
          {filtered.length} {filtered.length === 1 ? 'shop' : 'shops'} found
        </p>

        {/* Shop list */}
        <div className="space-y-3">
          {filtered.map(shop => <ShopCard key={shop.name} shop={shop} />)}
        </div>

        {/* Info card */}
        <div className="bg-brand-yellow-light rounded-2xl p-4 border border-brand-yellow">
          <p className="font-syne font-bold text-gray-900 text-sm mb-1">💡 Don't see your shop?</p>
          <p className="text-xs text-gray-600">
            When placing an order, select "Other" for shop preference and specify in your item description.
            We'll do our best to source it!
          </p>
        </div>
      </div>

      <AIChatWidget context="shops" />
    </div>
  )
}

export const Route = createFileRoute('/shops')({
  component: Shops,
})
