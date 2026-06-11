import { useEffect, useRef } from 'react'
import { useGameStore } from '@/store'
import type { Route, Mail as MailType } from '@/types'
import { timeAgo } from '@/utils/helpers'
import { Mail, CheckCircle, Users, Star, Package, AlertTriangle, ShoppingBag, Shield, UserPlus, Map } from 'lucide-react'

const activityIcons: Record<string, React.ReactNode> = {
  delivery: <Package className="w-4 h-4 text-blue-400" />,
  event: <AlertTriangle className="w-4 h-4 text-amber-glow" />,
  trade: <ShoppingBag className="w-4 h-4 text-emerald-glow" />,
  guild: <Shield className="w-4 h-4 text-arcane-400" />,
  recruit: <UserPlus className="w-4 h-4 text-gold-300" />,
}

function drawMap(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  routes: Route[],
  mails: MailType[],
  time: number
) {
  const pad = 40
  const dw = w - pad * 2
  const dh = h - pad * 2
  const scaleX = (x: number) => pad + (x / 500) * dw
  const scaleY = (y: number) => pad + (y / 400) * dh

  ctx.fillStyle = '#0a0f1e'
  ctx.fillRect(0, 0, w, h)

  ctx.strokeStyle = '#1a1a3e'
  ctx.lineWidth = 0.5
  for (let i = 0; i <= 10; i++) {
    const x = pad + (i / 10) * dw
    ctx.beginPath(); ctx.moveTo(x, pad); ctx.lineTo(x, h - pad); ctx.stroke()
    const y = pad + (i / 10) * dh
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w - pad, y); ctx.stroke()
  }

  routes.forEach(route => {
    const nodes = route.nodes
    if (nodes.length < 2) return
    ctx.strokeStyle = '#ffd70055'
    ctx.lineWidth = 2
    ctx.setLineDash([8, 6])
    ctx.beginPath()
    ctx.moveTo(scaleX(nodes[0].x), scaleY(nodes[0].y))
    for (let i = 1; i < nodes.length; i++) {
      ctx.lineTo(scaleX(nodes[i].x), scaleY(nodes[i].y))
    }
    ctx.stroke()
    ctx.setLineDash([])
  })

  routes.forEach(route => {
    route.nodes.forEach(node => {
      if (node.type !== 'post_office') return
      const x = scaleX(node.x)
      const y = scaleY(node.y)
      const pulse = Math.sin(time * 0.003 + node.x) * 0.3 + 0.7
      ctx.beginPath()
      ctx.arc(x, y, 12 * pulse, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(124, 58, 237, ${0.2 * pulse})`
      ctx.fill()
      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#9a5cff'
      ctx.fill()
      ctx.strokeStyle = '#b48eff'
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '10px "Noto Sans SC"'
      ctx.textAlign = 'center'
      ctx.fillText(node.name, x, y - 14)
    })
  })

  const transitMails = mails.filter(m => m.status === 'in_transit' || m.status === 'event' || m.status === 'rescuing')
  transitMails.forEach(mail => {
    const x = scaleX(mail.currentX)
    const y = scaleY(mail.currentY)
    const colorMap: Record<string, string> = {
      in_transit: '#60a5fa',
      event: '#ff8c00',
      rescuing: '#ffd700',
    }
    const c = colorMap[mail.status] ?? '#60a5fa'
    ctx.beginPath()
    ctx.arc(x, y, 4 + Math.sin(time * 0.005 + mail.progress * 10) * 1.5, 0, Math.PI * 2)
    ctx.fillStyle = c
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x, y, 8, 0, Math.PI * 2)
    ctx.fillStyle = c.replace(')', ',0.15)').replace('rgb', 'rgba')
    ctx.fill()
  })

  mails.filter(m => m.status === 'event').forEach(mail => {
    const x = scaleX(mail.currentX)
    const y = scaleY(mail.currentY)
    const pulse = Math.sin(time * 0.006) * 0.5 + 0.5
    ctx.beginPath()
    ctx.arc(x, y, 14 * pulse, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(220, 38, 38, ${0.3 * pulse})`
    ctx.fill()
  })

  const lx = w - 150
  const ly = h - 110
  ctx.fillStyle = 'rgba(10, 15, 30, 0.85)'
  ctx.strokeStyle = '#2d2d5e'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(lx - 10, ly - 10, 155, 105, 6)
  ctx.fill()
  ctx.stroke()
  const legend = [
    ['#9a5cff', '邮局'],
    ['#60a5fa', '运输中邮件'],
    ['#ff8c00', '事件邮件'],
    ['#ffd700', '救援中'],
    ['#dc2626', '危险事件'],
  ]
  legend.forEach(([color, label], i) => {
    const ey = ly + i * 18
    ctx.beginPath()
    ctx.arc(lx + 6, ey + 4, 4, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    ctx.fillStyle = '#94a3b8'
    ctx.font = '11px "Noto Sans SC"'
    ctx.textAlign = 'left'
    ctx.fillText(label, lx + 18, ey + 8)
  })
}

export default function Dashboard() {
  const { dashboard, routes, mails, postOffices, loading } = useGameStore()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      const rect = canvas.parentElement!.getBoundingClientRect()
      canvas.width = rect.width
      canvas.height = 400
    }
    resize()
    window.addEventListener('resize', resize)

    const loop = (time: number) => {
      drawMap(ctx, canvas.width, canvas.height, routes, mails, time)
      frameRef.current = requestAnimationFrame(loop)
    }
    frameRef.current = requestAnimationFrame(loop)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(frameRef.current)
    }
  }, [routes, mails])

  const today = new Date()
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`

  const stats = [
    { icon: <Mail className="w-5 h-5 text-arcane-400" />, label: '邮件总量', value: dashboard?.totalMails ?? 0 },
    { icon: <CheckCircle className="w-5 h-5 text-emerald-glow" />, label: '送达率', value: `${(dashboard?.deliveryRate ?? 0).toFixed(1)}%` },
    { icon: <Users className="w-5 h-5 text-blue-400" />, label: '活跃信使', value: dashboard?.activeMessengers ?? 0 },
    { icon: <Star className="w-5 h-5 text-gold-300" />, label: '今日积分', value: dashboard?.pointsToday ?? 0 },
  ]

  const activities = dashboard?.recentActivity ?? []

  return (
    <div className="page-enter space-y-6 p-6 max-w-7xl mx-auto">
      <header className="animate-fade-in">
        <h1 className="font-cinzel text-3xl font-bold text-arcane-200 tracking-wide">
          魔法邮局总览
        </h1>
        <p className="text-slate-400 mt-1">{dateStr}</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in">
        {stats.map((s, i) => (
          <div
            key={i}
            className="glass-card-hover p-4 flex items-center gap-3 animate-scale-in"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="p-2 rounded-lg bg-arcane-900/50">{s.icon}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <section className="animate-fade-in">
        <div className="flex items-center gap-2 mb-3">
          <Map className="w-5 h-5 text-arcane-400" />
          <h2 className="section-title">魔法世界地图</h2>
        </div>
        <div className="glass-card p-1 overflow-hidden">
          <canvas ref={canvasRef} className="w-full rounded-xl" />
        </div>
      </section>

      <section className="animate-fade-in">
        <h2 className="section-title mb-3">实时动态</h2>
        <div className="glass-card p-4 max-h-72 overflow-y-auto">
          {activities.length === 0 ? (
            <p className="text-slate-500 text-center py-8">暂无动态</p>
          ) : (
            <div className="space-y-3">
              {activities.map(act => (
                <div
                  key={act.id}
                  className="flex items-start gap-3 p-2 rounded-lg hover:bg-mystic-border/30 transition-colors"
                >
                  <div className="mt-0.5 shrink-0">
                    {activityIcons[act.type] ?? <Package className="w-4 h-4 text-slate-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-200 leading-relaxed">{act.description}</p>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0 whitespace-nowrap">
                    {timeAgo(act.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
