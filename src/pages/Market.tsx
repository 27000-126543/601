import { useGameStore } from '@/store'
import type { TradeListing } from '@/types'
import { rarityLabel, formatTime, formatDate } from '@/utils/helpers'
import { Store, Coins, TrendingUp, ShoppingCart, Tag, Package, User, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

const itemColors = ['#60a5fa', '#f472b6', '#34d399', '#fbbf24', '#a78bfa', '#fb923c']
const announcements = [
  '传说信使"暗影之翼"以 12,800 金币成交',
  '传送卷轴×5 以 3,200 金币售出',
  '史诗信使"霜月"以 8,500 金币成交',
]

function priceIndicator(listing: TradeListing) {
  if (listing.price > listing.suggestedMax) return { color: 'text-red-400', icon: <ArrowUpRight className="w-3 h-3" />, label: '高于建议' }
  if (listing.price < listing.suggestedMin) return { color: 'text-blue-400', icon: <ArrowDownRight className="w-3 h-3" />, label: '低于建议' }
  return { color: 'text-emerald-400', icon: null, label: '合理价格' }
}

function drawChart(canvas: HTMLCanvasElement, trends: { itemType: string; date: string; avgPrice: number; volume: number }[]) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width, h = canvas.height
  const pad = { t: 20, r: 20, b: 40, l: 50 }
  ctx.fillStyle = '#0a0f1e'
  ctx.fillRect(0, 0, w, h)

  const grouped = new Map<string, { date: string; avgPrice: number }[]>()
  trends.forEach(t => {
    if (!grouped.has(t.itemType)) grouped.set(t.itemType, [])
    grouped.get(t.itemType)!.push({ date: t.date, avgPrice: t.avgPrice })
  })
  if (grouped.size === 0) return

  const allDates = [...new Set(trends.map(t => t.date))].sort()
  let minP = Infinity, maxP = -Infinity
  trends.forEach(t => { minP = Math.min(minP, t.avgPrice); maxP = Math.max(maxP, t.avgPrice) })
  const pRange = maxP - minP || 1
  const sx = (i: number) => pad.l + (i / Math.max(allDates.length - 1, 1)) * (w - pad.l - pad.r)
  const sy = (p: number) => pad.t + (1 - (p - minP) / pRange) * (h - pad.t - pad.b)

  ctx.strokeStyle = '#1a1a3e'
  ctx.lineWidth = 0.5
  for (let i = 0; i <= 5; i++) {
    const y = pad.t + (i / 5) * (h - pad.t - pad.b)
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke()
    const val = maxP - (i / 5) * pRange
    ctx.fillStyle = '#64748b'
    ctx.font = '10px "Noto Sans SC"'
    ctx.textAlign = 'right'
    ctx.fillText(Math.round(val).toString(), pad.l - 6, y + 4)
  }

  allDates.forEach((d, i) => {
    if (i % Math.ceil(allDates.length / 6) !== 0 && i !== allDates.length - 1) return
    const x = sx(i)
    ctx.fillStyle = '#64748b'
    ctx.font = '10px "Noto Sans SC"'
    ctx.textAlign = 'center'
    ctx.fillText(d.slice(5), x, h - pad.b + 16)
  })

  let ci = 0
  grouped.forEach((points, name) => {
    const color = itemColors[ci % itemColors.length]
    ci++
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()
    points.forEach((p, i) => {
      const x = sx(allDates.indexOf(p.date))
      const y = sy(p.avgPrice)
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
    })
    ctx.stroke()
  })

  let li = 0
  const lx = pad.l + 8, ly = pad.t + 8
  ctx.fillStyle = 'rgba(10,15,30,0.8)'
  ctx.fillRect(lx - 4, ly - 4, 140, grouped.size * 18 + 8)
  grouped.forEach((_, name) => {
    const color = itemColors[li % itemColors.length]
    const ey = ly + li * 18 + 4
    ctx.fillStyle = color
    ctx.fillRect(lx, ey, 12, 3)
    ctx.fillStyle = '#94a3b8'
    ctx.font = '11px "Noto Sans SC"'
    ctx.textAlign = 'left'
    ctx.fillText(name, lx + 18, ey + 4)
    li++
  })
}

export default function Market() {
  const { tradeListings, priceTrends, buyTradeItem, fetchPriceTrends } = useGameStore()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [showModal, setShowModal] = useState(false)
  const [formType, setFormType] = useState<'messenger' | 'scroll'>('messenger')
  const [formName, setFormName] = useState('')
  const [formPrice, setFormPrice] = useState('')

  useEffect(() => { fetchPriceTrends() }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || priceTrends.length === 0) return
    const resize = () => {
      const rect = canvas.parentElement!.getBoundingClientRect()
      canvas.width = rect.width
      canvas.height = 260
      drawChart(canvas, priceTrends)
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [priceTrends])

  const rarityOf = (l: TradeListing) => {
    const map: Record<string, string> = { common: 'rarity-common', rare: 'rarity-rare', epic: 'rarity-epic', legendary: 'rarity-legendary' }
    return l.itemType === 'messenger' ? (map[(l as any).rarity] ?? 'rarity-common') : ''
  }

  return (
    <div className="page-enter space-y-6 p-6 max-w-7xl mx-auto">
      <header className="animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="w-7 h-7 text-arcane-400" />
            <h1 className="font-cinzel text-3xl font-bold text-arcane-200 tracking-wide">交易市场</h1>
          </div>
          <button className="magic-btn-gold flex items-center gap-2" onClick={() => setShowModal(true)}>
            <Tag className="w-4 h-4" />上架物品
          </button>
        </div>
        <div className="glass-card mt-3 px-4 py-2 flex items-center gap-2 overflow-hidden">
          <Coins className="w-4 h-4 text-gold-300 shrink-0" />
          <div className="animate-marquee whitespace-nowrap text-sm text-gold-300/80">
            {announcements.map((a, i) => <span key={i} className="mx-8">{a}</span>)}
          </div>
        </div>
      </header>

      <section className="animate-fade-in">
        <div className="flex items-center gap-2 mb-3">
          <ShoppingCart className="w-5 h-5 text-arcane-400" />
          <h2 className="section-title">在售列表</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tradeListings.map(l => {
            const ind = priceIndicator(l)
            return (
              <div key={l.id} className="glass-card-hover p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${l.itemType === 'messenger' ? 'bg-arcane-500/20 text-arcane-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                    {l.itemType === 'messenger' ? <Package className="w-3 h-3 inline mr-1" /> : <TrendingUp className="w-3 h-3 inline mr-1" />}
                    {l.itemType === 'messenger' ? '信使' : '卷轴'}
                  </span>
                  <span className="text-xs text-slate-500">{formatDate(l.createdAt)}</span>
                </div>
                <h3 className={`font-semibold text-lg ${rarityOf(l)}`}>{l.itemName}</h3>
                <div className="flex items-center gap-1 text-sm text-slate-400">
                  <User className="w-3.5 h-3.5" />{l.sellerId}
                </div>
                <div className="flex items-center gap-1">
                  <Coins className="w-5 h-5 text-gold-300" />
                  <span className="text-2xl font-bold text-gold-300">{l.price.toLocaleString()}</span>
                </div>
                <div className="text-xs text-slate-500">
                  建议 {l.suggestedMin.toLocaleString()} ~ {l.suggestedMax.toLocaleString()}
                  <span className="ml-2">7日均 {l.avgPrice7d.toLocaleString()}</span>
                </div>
                <div className={`flex items-center gap-1 text-xs ${ind.color}`}>
                  {ind.icon}{ind.label}
                </div>
                <button className="magic-btn w-full text-sm" onClick={() => buyTradeItem(l.id)}>
                  购买
                </button>
              </div>
            )
          })}
          {tradeListings.length === 0 && (
            <p className="text-slate-500 col-span-full text-center py-12">暂无在售物品</p>
          )}
        </div>
      </section>

      <section className="animate-fade-in">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-5 h-5 text-arcane-400" />
          <h2 className="section-title">价格走势</h2>
        </div>
        <div className="glass-card p-1 overflow-hidden">
          <canvas ref={canvasRef} className="w-full rounded-xl" />
        </div>
      </section>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="glass-card p-6 w-full max-w-md space-y-4 animate-scale-in" onClick={e => e.stopPropagation()}>
            <h2 className="section-title text-lg">上架物品</h2>
            <div className="flex gap-2">
              {(['messenger', 'scroll'] as const).map(t => (
                <button key={t} className={`flex-1 py-2 rounded-lg text-sm ${formType === t ? 'bg-arcane-500/30 text-arcane-200' : 'bg-slate-800/50 text-slate-400'}`} onClick={() => setFormType(t)}>
                  {t === 'messenger' ? '信使' : '卷轴'}
                </button>
              ))}
            </div>
            <input className="w-full bg-slate-800/60 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-arcane-500" placeholder="物品名称" value={formName} onChange={e => setFormName(e.target.value)} />
            <div className="relative">
              <Coins className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gold-300" />
              <input className="w-full bg-slate-800/60 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-200 outline-none focus:ring-1 focus:ring-arcane-500" placeholder="售价" type="number" value={formPrice} onChange={e => setFormPrice(e.target.value)} />
            </div>
            <p className="text-xs text-slate-500">系统将根据市场行情提供建议价格范围</p>
            <button className="magic-btn-gold w-full py-2" onClick={() => setShowModal(false)}>
              确认上架
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
