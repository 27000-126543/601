import { NavLink, Outlet } from 'react-router-dom'
import {
  Home,
  Building2,
  MapPin,
  Store,
  Shield,
  BarChart3,
  Trophy,
  Zap,
} from 'lucide-react'
import { useGameStore } from '@/store'
import { useEffect, useMemo } from 'react'

const navItems = [
  { to: '/', icon: Home, label: '总览大厅' },
  { to: '/post-office', icon: Building2, label: '邮局管理' },
  { to: '/tracking', icon: MapPin, label: '邮件追踪' },
  { to: '/market', icon: Store, label: '交易市场' },
  { to: '/guild', icon: Shield, label: '公会大厅' },
  { to: '/report', icon: BarChart3, label: '周报中心' },
  { to: '/leaderboard', icon: Trophy, label: '排行榜' },
]

function StarsBackground() {
  const stars = useMemo(() => {
    return Array.from({ length: 80 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      delay: `${Math.random() * 5}s`,
      size: Math.random() > 0.9 ? 3 : Math.random() > 0.7 ? 2 : 1,
    }))
  }, [])

  return (
    <div className="stars-bg">
      {stars.map((s) => (
        <div
          key={s.id}
          className="star"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  )
}

export default function Layout() {
  const { fetchAll, dashboard, simulating, simulateTick } = useGameStore()

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  useEffect(() => {
    const interval = setInterval(() => {
      simulateTick()
    }, 8000)
    return () => clearInterval(interval)
  }, [simulateTick])

  return (
    <div className="flex h-screen overflow-hidden bg-mystic-bg">
      <StarsBackground />
      <aside className="relative z-10 flex flex-col w-60 border-r border-mystic-border bg-mystic-surface/90 backdrop-blur-xl">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-mystic-border">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-arcane-500 to-arcane-700 shadow-lg shadow-arcane-500/20">
            <Zap className="w-5 h-5 text-gold-300" />
          </div>
          <div>
            <h1 className="font-cinzel text-base font-bold text-arcane-200 leading-tight">魔法邮局</h1>
            <p className="text-[10px] text-arcane-400 tracking-widest">ARCANE POST</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-arcane-600/30 text-arcane-200 border border-arcane-500/30 shadow-[0_0_10px_rgba(124,58,237,0.1)]'
                    : 'text-slate-400 hover:text-arcane-300 hover:bg-mystic-card/50 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-mystic-border">
          <button
            onClick={simulateTick}
            disabled={simulating}
            className="w-full magic-btn-gold flex items-center justify-center gap-2"
          >
            <Zap className={`w-4 h-4 ${simulating ? 'animate-spin' : ''}`} />
            <span>{simulating ? '模拟中...' : '推进时间'}</span>
          </button>
          {dashboard && (
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
              <div>
                <div className="font-mono text-sm text-gold-300">{dashboard.totalMails}</div>
                <div className="text-[10px] text-slate-500">邮件</div>
              </div>
              <div>
                <div className="font-mono text-sm text-emerald-glow">{dashboard.deliveryRate}%</div>
                <div className="text-[10px] text-slate-500">送达率</div>
              </div>
            </div>
          )}
        </div>
      </aside>

      <main className="relative z-10 flex-1 overflow-y-auto">
        <div className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
