import { createFileRoute } from '@tanstack/react-router'
import { getStore } from '@netlify/blobs'
import type { Order } from './api.orders'

export const Route = createFileRoute('/api/orders/$id')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        try {
          const store = getStore({ name: 'tamanga-orders', consistency: 'strong' })
          const order = await store.get(params.id, { type: 'json' }) as Order | null

          if (!order) {
            return new Response(JSON.stringify({ error: 'Order not found' }), {
              status: 404,
              headers: { 'Content-Type': 'application/json' },
            })
          }

          return new Response(JSON.stringify({ order }), {
            headers: { 'Content-Type': 'application/json' },
          })
        } catch (error: any) {
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          })
        }
      },

      PUT: async ({ request, params }) => {
        try {
          const store = getStore({ name: 'tamanga-orders', consistency: 'strong' })
          const existing = await store.get(params.id, { type: 'json' }) as Order | null

          if (!existing) {
            return new Response(JSON.stringify({ error: 'Order not found' }), {
              status: 404,
              headers: { 'Content-Type': 'application/json' },
            })
          }

          const updates = await request.json()
          const updated: Order = {
            ...existing,
            ...updates,
            id: existing.id,
            createdAt: existing.createdAt,
            updatedAt: new Date().toISOString(),
          }

          await store.setJSON(params.id, updated)

          return new Response(JSON.stringify({ order: updated }), {
            headers: { 'Content-Type': 'application/json' },
          })
        } catch (error: any) {
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          })
        }
      },
    },
  },
})
