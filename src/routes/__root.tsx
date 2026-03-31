import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { Link, useRouterState } from '@tanstack/react-router'
import { Home, PlusCircle, MapPin, Store, ShieldCheck } from 'lucide-react'

import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Tamanga – Personal Shopper Lusaka' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous' as const,
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap',
      },
    ],
  }),
  shellComponent: RootDocument,
})

const navItems = [
  { to: '/', icon: Home, label: 'Home', exact: true },
  { to: '/new-order', icon: PlusCircle, label: 'Order', exact: false },
  { to: '/track', icon: MapPin, label: 'Track', exact: false },
  { to: '/shops', icon: Store, label: 'Shops', exact: false },
  { to: '/admin', icon: ShieldCheck, label: 'Admin', exact: false },
] as const

function BottomNav() {
  const router = useRouterState()
  const pathname = router.location.pathname

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
      <div className="flex items-center justify-around h-[62px] max-w-lg mx-auto px-2">
        {navItems.map(({ to, icon: Icon, label, exact }) => {
          const active = exact ? pathname === to : pathname.startsWith(to)
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all ${
                active ? 'text-brand-red' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <div
                className={`p-1 rounded-lg transition-all ${
                  active ? 'bg-brand-red-light' : ''
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-2'}`} />
              </div>
              <span className={`text-[10px] ${active ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-gray-50">
        <div className="min-h-screen pb-[70px]">
          {children}
        </div>
        <BottomNav />
        <Scripts />
      </body>
    </html>
  )
}
