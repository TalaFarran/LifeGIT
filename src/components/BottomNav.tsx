import { BookHeart, Compass, Target, User } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { APP_CONFIG } from '../config/app'

const TABS = [
  { to: '/', label: 'My Challenges', icon: Target, end: true, badge: null },
  { to: '/discover', label: 'Discover', icon: Compass, end: false, badge: null },
  { to: '/journal', label: APP_CONFIG.journalTabName, icon: BookHeart, end: false, badge: 'Soon' },
  { to: '/profile', label: 'Profile', icon: User, end: false, badge: null },
] as const

export function BottomNav() {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-md safe-bottom"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 px-2 pt-2">
        {TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              id={`nav-tab-${tab.label.toLowerCase().replace(/\s+/g, '-')}`}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-teal-700' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} />
                    {tab.badge && (
                      <span className="absolute -right-7 -top-1.5 rounded-full bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold text-indigo-700">
                        {tab.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate">{tab.label}</span>
                  {isActive && (
                    <span className="h-1 w-4 rounded-full bg-teal-600" aria-hidden="true" />
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
