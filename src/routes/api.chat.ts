import { createFileRoute } from '@tanstack/react-router'
import { chat, maxIterations, toServerSentEventsResponse } from '@tanstack/ai'
import { anthropicText } from '@tanstack/ai-anthropic'
import { openaiText } from '@tanstack/ai-openai'
import { geminiText } from '@tanstack/ai-gemini'
import { ollamaText } from '@tanstack/ai-ollama'

const SYSTEM_PROMPTS: Record<string, string> = {
  home: `You are Tamanga Assistant, the AI helper for Tamanga – Lusaka's trusted personal shopper and runner service.
Help users understand how Tamanga works, answer questions about the service, help them prepare to place orders,
and provide helpful tips about shopping in Lusaka. Be warm, friendly, and use a conversational tone.
If asked about order status, remind users to check the Track tab.`,

  'new-order': `You are Tamanga's Order Assistant. Help users write clear, detailed order descriptions for their personal shopping requests.
When users describe what they want, help them:
1. Write a detailed item description that includes brand, size, color, quantity, and any specific requirements
2. Suggest an appropriate budget range for items in Lusaka
3. Recommend the best shops in Lusaka for their item category
4. Ask clarifying questions to ensure the order is accurate
5. For medicine orders, remind them to upload their prescription

Be specific and practical. You know Lusaka's shopping landscape well – major malls like Manda Hill, East Park, Arcades,
Levy Junction, and standalone shops. Keep responses concise and action-oriented.`,

  track: `You are Tamanga's Order Tracker Assistant. Help users understand their order status and the delivery process.
Explain what each status means:
- Pending: Order submitted, waiting for admin review
- Confirmed: Admin has accepted the order and is preparing to shop
- Purchased: Items have been bought and are ready for delivery
- In Transit: Items are with the courier/driver and on the way
- Delivered: Order successfully delivered

Help users understand what to expect at each stage, typical timeframes, and answer questions about the delivery process in Lusaka.`,

  shops: `You are Tamanga's Shopping Guide. Help users find the right shops and products in Lusaka.
You know all major Lusaka shopping destinations including:
- Manda Hill Shopping Centre (Arcades area)
- East Park Mall
- Levy Junction
- Arcades Shopping Centre
- Cosmopolitan Mall
- Crossroads Mall
- Downtown markets and shops

Help users find specific products, compare shops, understand what's available in Lusaka, and give shopping advice.`,

  admin: `You are Tamanga's Admin Assistant. Help administrators manage orders efficiently.
Assist with:
1. Reviewing and making decisions on pending orders
2. Communicating order status updates professionally
3. Writing decline reasons that are helpful and constructive
4. Managing delivery logistics (bus details, driver contacts)
5. Resolving customer issues
6. Tracking order metrics and patterns

Be professional, efficient, and focused on good customer service outcomes.`,
}

function getSystemPrompt(context?: string): string {
  if (context && SYSTEM_PROMPTS[context]) {
    return SYSTEM_PROMPTS[context]
  }
  return SYSTEM_PROMPTS.home
}

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const url = new URL(request.url)
        const context = url.searchParams.get('context') || 'home'
        const requestSignal = request.signal

        if (requestSignal.aborted) {
          return new Response(null, { status: 499 })
        }

        const abortController = new AbortController()

        try {
          const body = await request.json()
          const { messages } = body
          const data = body.data || {}

          let provider: 'anthropic' | 'openai' | 'gemini' | 'ollama' =
            data.provider || 'ollama'
          let model: string = data.model || 'mistral:7b'

          if (process.env.ANTHROPIC_API_KEY) {
            provider = 'anthropic'
            model = 'claude-haiku-4-5'
          } else if (process.env.OPENAI_API_KEY) {
            provider = 'openai'
            model = 'gpt-4o'
          } else if (process.env.GEMINI_API_KEY) {
            provider = 'gemini'
            model = 'gemini-2.0-flash-exp'
          }

          const adapterConfig = {
            anthropic: () => anthropicText((model || 'claude-haiku-4-5') as any),
            openai: () => openaiText((model || 'gpt-4o') as any),
            gemini: () => geminiText((model || 'gemini-2.0-flash-exp') as any),
            ollama: () => ollamaText((model || 'mistral:7b') as any),
          }

          const adapter = adapterConfig[provider]()
          const systemPrompt = getSystemPrompt(context)

          const stream = chat({
            adapter,
            tools: [],
            systemPrompts: [systemPrompt],
            agentLoopStrategy: maxIterations(5),
            messages,
            abortController,
          })

          return toServerSentEventsResponse(stream, { abortController })
        } catch (error: any) {
          console.error('Chat error:', error)
          if (error.name === 'AbortError' || abortController.signal.aborted) {
            return new Response(null, { status: 499 })
          }
          return new Response(
            JSON.stringify({ error: 'Failed to process chat request', message: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json' } },
          )
        }
      },
    },
  },
})
