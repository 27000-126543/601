import { useGameStore } from '@/store'
import type { Mail, Route, Messenger } from '@/types'
import {
  statusLabel, statusColor, statusBg, eventTypeLabel, eventTypeIcon,
  formatTime, timeAgo, getMessengerName, getRouteName,
  mailProgressColor, isMailInDanger,
} from '@/utils/helpers'
import {
  MapPin, AlertTriangle, Package, Clock, Shield,
  Route as RouteIcon, CheckCircle, XCircle, Zap, RefreshCw,
} from 'lucide-react'
import { useState, useRef, useEffect, useCallback } from 'react'

type TabKey = 'all' | 'in_transit' | 'event' | 'delivered' | 'failed'

const tabs: { key: TabKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'in_transit', label: '运输中' },
  { key: 'event', label: '事件中' },
  { key: 'delivered', label: '已送达' },
  { key: 'failed', label: '失败' },
]

const statusDotColor: Record<string, string> = {
  in_transit: '#3b82f6',
  event: '#ff8c00',
  delivered: '#00d4aa',
  failed: '#dc2626',
  pending: '#94a3b8',
  rescuing: '#ff8c00',
}

function drawMap(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  mails: Mail[], routes: Route[],
  selectedId: string | null, tick: number,
) {
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#0d1b2a'
  ctx.fillRect(0, 0, w, h)

  ctx.strokeStyle = '#1a1a3e'
  ctx.lineWidth = 1
  for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke() }
  for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke() }

  const pad = 60
  for (const route of routes) {
    if (route.nodes.length < 2) continue
    ctx.strokeStyle = 'rgba(255,215,0,0.35)'
    ctx.lineWidth = 2
    ctx.setLineDash([8, 4])
    ctx.beginPath()
    const ns = route.nodes.map(n => ({
      x: pad + (n.x / 1000) * (w - pad * 2),
      y: pad + (n.y / 1000) * (h - pad * 2),
      name: n.name,
    }))
    ctx.moveTo(ns[0].x, ns[0].y)
    for (let i = 1; i < ns.length; i++) ctx.lineTo(ns[i].x, ns[i].y)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = 'rgba(255,215,0,0.6)'
    ctx.font = '11px Noto Sans SC'
    for (const n of ns) {
      ctx.beginPath()
      ctx.arc(n.x, n.y, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillText(n.name, n.x + 6, n.y - 6)
    }
  }

  for (const mail of mails) {
    if (mail.status !== 'in_transit' && mail.status !== 'event' && mail.status !== 'rescuing') continue
    const mx = pad + (mail.currentX / 1000) * (w - pad * 2)
    const my = pad + (mail.currentY / 1000) * (h - pad * 2)
    const color = statusDotColor[mail.status] ?? '#94a3b8'
    const isSelected = mail.id === selectedId

    if (mail.status === 'event') {
      const pulse = 6 + Math.sin(tick * 0.08) * 4
      const grad = ctx.createRadialGradient(mx, my, 0, mx, my, pulse + 8)
      grad.addColorStop(0, color + '60')
      grad.addColorStop(1, 'transparent')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(mx, my, pulse + 8, 0, Math.PI * 2)
      ctx.fill()
    } else {
      const grad = ctx.createRadialGradient(mx, my, 0, mx, my, 12)
      grad.addColorStop(0, color + '80')
      grad.addColorStop(1, 'transparent')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(mx, my, 12, 0, Math.PI * 2)
      ctx.fill()
    }

    if (isSelected) {
      ctx.strokeStyle = '#ffd700'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(mx, my, 14, 0, Math.PI * 2)
      ctx.stroke()
    }

    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(mx, my, 5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#e2e8f0'
    ctx.font = 'bold 10px JetBrains Mono'
    ctx.fillText(`${Math.round(mail.progress * 100)}%`, mx + 10, my + 4)
  }
}

function MailDetailPanel({ mail, routes, messengers, onRescue, onReroute }: {
  mail: Mail
  routes: Route[]
  messengers: Messenger[]
  onRescue: () => void
  onReroute: () => void
}) {
  const route = routes.find(r => r.id === mail.routeId)

  return (
    <div className="glass-card p-4 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h3 className="section-title">邮件详情</h3>
        <span className={`px-2 py-0.5 rounded text-xs ${statusBg(mail.status)}`}>
          {statusLabel(mail.status)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2 text-slate-400">
          <Package className="w-4 h-4" />
          <span>ID: {mail.id.slice(0, 8)}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <RouteIcon className="w-4 h-4" />
          <span>{getRouteName(mail.routeId, routes)}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Shield className="w-4 h-4" />
          <span>{getMessengerName(mail.messengerId, messengers)}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-4 h-4" />
          <span>剩余 {formatTime(mail.remainingTime)}</span>
        </div>
      </div>

      {route && (
        <div className="space-y-1">
          <p className="text-xs text-slate-500 mb-2">路线节点</p>
          <div className="flex items-center gap-0">
            {route.nodes.map((node, i) => (
              <div key={node.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full border-2 ${
                    i < Math.round(mail.progress * (route.nodes.length - 1))
                      ? 'bg-emerald-glow border-emerald-glow'
                      : i === Math.round(mail.progress * (route.nodes.length - 1))
                        ? 'bg-gold-300 border-gold-300 shadow-[0_0_6px_rgba(255,215,0,0.6)]'
                        : 'bg-mystic-border border-mystic-border'
                  }`} />
                  <span className="text-[10px] text-slate-500 mt-1 max-w-[48px] truncate">{node.name}</span>
                </div>
                {i < route.nodes.length - 1 && (
                  <div className={`w-6 h-0.5 mx-1 ${
                    i < Math.round(mail.progress * (route.nodes.length - 1))
                      ? 'bg-emerald-glow' : 'bg-mystic-border'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {mail.events.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500">事件记录</p>
          {mail.events.map(ev => (
            <div key={ev.id} className="flex items-start gap-2 text-sm bg-mystic-surface/50 rounded-lg px-3 py-2">
              <span className="text-base">{eventTypeIcon(ev.type)}</span>
              <div className="flex-1">
                <div className="text-amber-300 text-xs font-medium">{eventTypeLabel(ev.type)}</div>
                <div className="text-slate-400 text-xs">{ev.description}</div>
              </div>
              {ev.resolvedAt && <CheckCircle className="w-4 h-4 text-emerald-glow flex-shrink-0 mt-0.5" />}
            </div>
          ))}
        </div>
      )}

      {mail.score && (
        <div className="glass-card p-3 text-center space-y-1">
          <p className="text-xs text-slate-500">投递评分</p>
          <div className="font-mono text-2xl text-gold-300">{mail.score.totalPoints}</div>
          <div className="flex justify-center gap-4 text-xs text-slate-400">
            <span>时效 {mail.score.timeliness}</span>
            <span>完整 {mail.score.completeness}</span>
          </div>
        </div>
      )}

      {mail.status === 'event' && (
        <div className="flex gap-2">
          <button onClick={onRescue} className="magic-btn flex-1 flex items-center justify-center gap-2">
            <Shield className="w-4 h-4" /> 派遣救援
          </button>
          <button onClick={onReroute} className="magic-btn-gold flex-1 flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4" /> 改道
          </button>
        </div>
      )}
    </div>
  )
}

export default function Tracking() {
  const { mails, routes, messengers, rescueMail, rerouteMail } = useGameStore()
  const [tab, setTab] = useState<TabKey>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tickRef = useRef(0)
  const rafRef = useRef(0)

  const filtered = mails.filter(m => tab === 'all' || m.status === tab)
  const selected = mails.find(m => m.id === selectedId) ?? null
  const eventMails = mails.filter(m => m.status === 'event')

  const canvasLoop = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * devicePixelRatio
    canvas.height = rect.height * devicePixelRatio
    ctx.scale(devicePixelRatio, devicePixelRatio)
    drawMap(ctx, rect.width, rect.height, mails, routes, selectedId, tickRef.current++)
    rafRef.current = requestAnimationFrame(canvasLoop)
  }, [mails, routes, selectedId])

  useEffect(() => {
    rafRef.current = requestAnimationFrame(canvasLoop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [canvasLoop])

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const cx = e.clientX - rect.left
    const cy = e.clientY - rect.top
    const pad = 60
    let nearest: Mail | null = null
    let nearestDist = Infinity
    for (const m of mails) {
      if (m.status !== 'in_transit' && m.status !== 'event' && m.status !== 'rescuing') continue
      const mx = pad + (m.currentX / 1000) * (rect.width - pad * 2)
      const my = pad + (m.currentY / 1000) * (rect.height - pad * 2)
      const d = Math.hypot(cx - mx, cy - my)
      if (d < nearestDist && d < 20) { nearest = m; nearestDist = d }
    }
    setSelectedId(nearest?.id ?? null)
  }

  return (
    <div className="p-6 space-y-4 h-full flex flex-col">
      {eventMails.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-red-900/30 border border-red-500/40 animate-pulse-glow">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <span className="text-red-300 text-sm font-medium">
            {eventMails.length} 封邮件遭遇事件，需要立即处理！
          </span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h1 className="section-title text-xl flex items-center gap-2">
          <MapPin className="w-5 h-5" /> 邮件追踪
        </h1>
        <div className="flex gap-1">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                tab === t.key
                  ? 'bg-arcane-600/50 text-arcane-200 border border-arcane-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        <div className="flex-1 glass-card overflow-hidden relative">
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="w-full h-full cursor-crosshair"
          />
        </div>

        {selected && (
          <div className="w-80 flex-shrink-0 overflow-y-auto">
            <MailDetailPanel
              mail={selected}
              routes={routes}
              messengers={messengers}
              onRescue={() => rescueMail(selected.id)}
              onReroute={() => rerouteMail(selected.id)}
            />
          </div>
        )}
      </div>

      <div className="glass-card p-4 max-h-64 overflow-y-auto">
        <div className="grid gap-2">
          {filtered.length === 0 && (
            <p className="text-center text-slate-500 py-6 text-sm">暂无邮件</p>
          )}
          {filtered.map(m => (
            <div
              key={m.id}
              onClick={() => setSelectedId(m.id === selectedId ? null : m.id)}
              className={`flex items-center gap-4 px-4 py-2.5 rounded-lg cursor-pointer transition-all ${
                m.id === selectedId
                  ? 'bg-arcane-600/30 border border-arcane-500/40'
                  : 'bg-mystic-surface/40 border border-transparent hover:bg-mystic-surface/80'
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-mono text-xs text-slate-300">{m.id.slice(0, 8)}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${statusBg(m.status)}`}>
                    {statusLabel(m.status)}
                  </span>
                  {isMailInDanger(m) && (
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                  <span className="flex items-center gap-1"><RouteIcon className="w-3 h-3" />{getRouteName(m.routeId, routes)}</span>
                  <span className="flex items-center gap-1"><Shield className="w-3 h-3" />{getMessengerName(m.messengerId, messengers)}</span>
                </div>
              </div>
              <div className="w-32 flex-shrink-0">
                <div className="progress-bar">
                  <div className={`progress-fill ${mailProgressColor(m.progress, m.status)}`} style={{ width: `${m.progress * 100}%` }} />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>{Math.round(m.progress * 100)}%</span>
                  <span>{formatTime(m.remainingTime)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
