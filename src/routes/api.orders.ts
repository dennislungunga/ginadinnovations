import { createFileRoute } from '@tanstack/react-router'
import { getStore } from '@netlify/blobs'

export interface Order {
  id: string
  createdAt: string
  updatedAt: string
  status: 'pending' | 'confirmed' | 'purchased' | 'in_transit' | 'delivered' | 'declined'
  customerName: string
  phone: string
  nrcNumber: string
  itemDescription: string
  category: string
  prescriptionUrl?: string
  budget: string
  shopPreference: string
  deliveryDestination: string
  location: string
  busPlate?: string
  driverPhone?: string
  receiptUrl?: string
  adminNotes?: string
  declinedReason?: string
}

function generateId() {
  return `TM-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
}

export const Route = createFileRoute('/api/orders')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url)
          const phone = url.searchParams.get('phone')
          const store = getStore({ name: 'tamanga-orders', consistency: 'strong' })
          const { blobs } = await store.list()

          const orders: Order[] = []
          for (const blob of blobs) {
            const order = await store.get(blob.key, { type: 'json' }) as Order | null
            if (order) {
              if (!phone || order.phone === phone) {
                orders.push(order)
              }
            }
          }

          orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

          return new Response(JSON.stringify({ orders }), {
            headers: { 'Content-Type': 'application/json' },
          })
        } catch (error: any) {
          console.error('Orders GET error:', error)
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          })
        }
      },

      POST: async ({ request }) => {
        try {
          const body = await request.json()
          const store = getStore({ name: 'tamanga-orders', consistency: 'strong' })

          const order: Order = {
            id: generateId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: 'pending',
            customerName: body.customerName,
            phone: body.phone,
            nrcNumber: body.nrcNumber,
            itemDescription: body.itemDescription,
            category: body.category,
            prescriptionUrl: body.prescriptionUrl,
            budget: body.budget,
            shopPreference: body.shopPreference,
            deliveryDestination: body.deliveryDestination,
            location: body.location,
          }

          await store.setJSON(order.id, order)

          return new Response(JSON.stringify({ order }), {
            status: 201,
            headers: { 'Content-Type': 'application/json' },
          })
        } catch (error: any) {
          console.error('Orders POST error:', error)
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          })
        }
      },
    },
  },
})
