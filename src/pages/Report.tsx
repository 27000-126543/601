import { useGameStore } from '@/store'
import { BarChart3, Download, TrendingUp, Activity, Radar as RadarIcon } from 'lucide-react'
import { useRef, useEffect } from 'react'

function drawHeatmap(canvas: HTMLCanvasElement, routes: { id: string; name: string; nodes: { x: number; y: number }[] }[], frequency: Record<string, number>) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#0d1b2a'
  ctx.fillRect(0, 0, width, height)

  ctx.strokeStyle = '#1a1a3e'
  ctx.lineWidth = 0.5
  for (let x = 0; x < width; x += 30) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke()
  }
  for (let y = 0; y < height; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke()
  }

  const maxFreq = Math.max(1, ...Object.values(frequency))
  const scaleX = width / 500
  const scaleY = height / 400

  routes.forEach(route => {
    const freq = frequency[route.id] || 0
    const ratio = freq / maxFreq
    const r = Math.floor(50 + ratio * 200)
    const g = Math.floor(150 - ratio * 100)
    const b = Math.floor(255 - ratio * 200)
    ctx.strokeStyle = `rgb(${r},${g},${b})`
    ctx.lineWidth = 2 + ratio * 6
    ctx.shadowColor = `rgba(${r},${g},${b},0.5)`
    ctx.shadowBlur = ratio * 15
    ctx.beginPath()
    route.nodes.forEach((n, i) => {
      const x = n.x * scaleX
      const y = n.y * scaleY
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.shadowBlur = 0

    if (route.nodes.length > 0) {
      const mid = route.nodes[Math.floor(route.nodes.length / 2)]
      ctx.fillStyle = `rgba(${r},${g},${b},0.9)`
      ctx.font = '10px sans-serif'
      ctx.fillText(`${route.name}(${freq})`, mid.x * scaleX + 8, mid.y * scaleY)
    }
  })

  const legend = [{ t: '热门', c: 'rgb(255,80,80)' }, { t: '中等', c: 'rgb(200,150,150)' }, { t: '冷门', c: 'rgb(50,150,255)' }]
  legend.forEach((l, i) => {
    ctx.fillStyle = l.c
    ctx.fillRect(width - 90, 10 + i * 22, 16, 10)
    ctx.fillStyle = '#a0a0c0'
    ctx.font = '11px sans-serif'
    ctx.fillText(l.t, width - 68, 18 + i * 22)
  })
}

function drawLineChart(canvas: HTMLCanvasElement, data: { date: string; rate: number }[], title: string, color: string) {
  const ctx = canvas.getContext('2d')
  if (!ctx || data.length === 0) return
  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#151530'
  ctx.fillRect(0, 0, width, height)

  const pad = { l: 40, r: 20, t: 30, b: 30 }
  const w = width - pad.l - pad.r
  const h = height - pad.t - pad.b
  const maxY = 100
  const minY = 0

  const avg = data.reduce((s, d) => s + d.rate, 0) / data.length

  ctx.strokeStyle = '#2d2d5e'
  ctx.lineWidth = 0.5
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (h * i) / 4
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + w, y); ctx.stroke()
    ctx.fillStyle = '#666688'
    ctx.font = '10px monospace'
    ctx.fillText(`${Math.round(maxY - (maxY - minY) * i / 4)}%`, 5, y + 3)
  }

  ctx.strokeStyle = '#666688'
  ctx.setLineDash([4, 4])
  const avgY = pad.t + h * (1 - (avg - minY) / (maxY - minY))
  ctx.beginPath(); ctx.moveTo(pad.l, avgY); ctx.lineTo(pad.l + w, avgY); ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = '#ffd700'
  ctx.font = '10px sans-serif'
  ctx.fillText(`均值: ${avg.toFixed(0)}%`, pad.l + w - 70, avgY - 4)

  const stepX = w / (data.length - 1 || 1)
  const points = data.map((d, i) => ({
    x: pad.l + stepX * i,
    y: pad.t + h * (1 - (d.rate - minY) / (maxY - minY)),
  }))

  const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + h)
  grad.addColorStop(0, color + '66')
  grad.addColorStop(1, color + '00')
  ctx.fillStyle = grad
  ctx.beginPath()
  points.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, pad.t + h); else ctx.lineTo(p.x, p.y) })
  ctx.lineTo(points[points.length - 1].x, pad.t + h)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.beginPath()
  points.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y) })
  ctx.stroke()

  points.forEach((p, i) => {
    ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#a0a0c0'
    ctx.font = '9px sans-serif'
    ctx.fillText(data[i].date.slice(5), p.x - 12, pad.t + h + 14)
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 9px monospace'
    ctx.fillText(`${data[i].rate}%`, p.x - 12, p.y - 6)
  })

  ctx.fillStyle = '#e0e0ff'
  ctx.font = 'bold 12px sans-serif'
  ctx.fillText(title, pad.l, 18)
}

function drawPriceTrends(canvas: HTMLCanvasElement, data: { itemType: string; date: string; avgPrice: number; volume: number }[]) {
  const ctx = canvas.getContext('2d')
  if (!ctx || data.length === 0) return
  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#151530'
  ctx.fillRect(0, 0, width, height)

  const pad = { l: 50, r: 80, t: 30, b: 30 }
  const w = width - pad.l - pad.r
  const h = height - pad.t - pad.b

  const items = [...new Set(data.map(d => d.itemType))]
  const colors = ['#ffd700', '#60a5fa', '#a855f7', '#00d4aa', '#ff8c00']
  const allPrices = data.map(d => d.avgPrice)
  const maxY = Math.max(...allPrices) * 1.1
  const dates = [...new Set(data.map(d => d.date))].sort()

  ctx.strokeStyle = '#2d2d5e'
  ctx.lineWidth = 0.5
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (h * i) / 4
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + w, y); ctx.stroke()
    ctx.fillStyle = '#666688'
    ctx.font = '10px monospace'
    ctx.fillText(`${Math.round(maxY - maxY * i / 4)}`, 5, y + 3)
  }

  items.forEach((item, idx) => {
    const color = colors[idx % colors.length]
    const itemData = dates.map(date => {
      const entry = data.find(d => d.itemType === item && d.date === date)
      return entry?.avgPrice ?? null
    })

    const stepX = w / (dates.length - 1 || 1)
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()
    let started = false
    itemData.forEach((v, i) => {
      if (v === null) return
      const x = pad.l + stepX * i
      const y = pad.t + h * (1 - v / maxY)
      if (!started) { ctx.moveTo(x, y); started = true }
      else ctx.lineTo(x, y)
    })
    ctx.stroke()

    ctx.fillStyle = color
    ctx.fillRect(width - 75, 10 + idx * 16, 10, 8)
    ctx.fillStyle = '#a0a0c0'
    ctx.font = '11px sans-serif'
    ctx.fillText(item, width - 60, 18 + idx * 16)
  })

  dates.forEach((date, i) => {
    ctx.fillStyle = '#666688'
    ctx.font = '9px sans-serif'
    const x = pad.l + (w * i) / (dates.length - 1 || 1)
    ctx.fillText(date.slice(5), x - 12, pad.t + h + 14)
  })

  ctx.fillStyle = '#e0e0ff'
  ctx.font = 'bold 12px sans-serif'
  ctx.fillText('交易价格走势', pad.l, 18)
}

function drawRadar(canvas: HTMLCanvasElement, stats: { name: string; attrs: { speed: number; endurance: number; magicResist: number; luck: number } }[], colors: string[]) {
  const ctx = canvas.getContext('2d')
  if (!ctx || stats.length === 0) return
  const { width, height } = canvas
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = '#151530'
  ctx.fillRect(0, 0, width, height)

  const cx = width / 2
  const cy = height / 2
  const r = Math.min(width, height) / 2 - 40
  const labels = ['速度', '耐力', '魔抗', '运气']
  const axes = ['speed', 'endurance', 'magicResist', 'luck'] as const
  const maxV = 50

  for (let l = 1; l <= 4; l++) {
    ctx.strokeStyle = '#2d2d5e'
    ctx.lineWidth = 0.5
    ctx.beginPath()
    axes.forEach((_, i) => {
      const ang = (Math.PI * 2 * i) / axes.length - Math.PI / 2
      const x = cx + (r * l / 4) * Math.cos(ang)
      const y = cy + (r * l / 4) * Math.sin(ang)
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
    })
    ctx.closePath()
    ctx.stroke()
  }

  axes.forEach((_, i) => {
    const ang = (Math.PI * 2 * i) / axes.length - Math.PI / 2
    ctx.strokeStyle = '#2d2d5e'
    ctx.lineWidth = 0.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + r * Math.cos(ang), cy + r * Math.sin(ang))
    ctx.stroke()
    ctx.fillStyle = '#c0c0e0'
    ctx.font = '12px sans-serif'
    const tx = cx + (r + 18) * Math.cos(ang)
    const ty = cy + (r + 18) * Math.sin(ang)
    ctx.fillText(labels[i], tx - 12, ty + 4)
  })

  stats.forEach((s, idx) => {
    const color = colors[idx % colors.length]
    ctx.fillStyle = color + '33'
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()
    axes.forEach((key, i) => {
      const v = Math.min(maxV, s.attrs[key])
      const ang = (Math.PI * 2 * i) / axes.length - Math.PI / 2
      const x = cx + (r * v / maxV) * Math.cos(ang)
      const y = cy + (r * v / maxV) * Math.sin(ang)
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
    })
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  })
}

export default function Report() {
  const { weeklyReport, fetchWeeklyReport, routes } = useGameStore()
  const heatmapRef = useRef<HTMLCanvasElement>(null)
  const curveRef = useRef<HTMLCanvasElement>(null)
  const priceRef = useRef<HTMLCanvasElement>(null)
  const radarRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => { fetchWeeklyReport() }, [fetchWeeklyReport])

  useEffect(() => {
    if (!weeklyReport || !routes) return
    const freq: Record<string, number> = {}
    weeklyReport.routeHeatmap.forEach(r => { freq[r.routeId] = r.frequency })
    if (heatmapRef.current) drawHeatmap(heatmapRef.current, routes, freq)
    if (curveRef.current && weeklyReport.deliveryRateCurve.length > 0) {
      drawLineChart(curveRef.current, weeklyReport.deliveryRateCurve, '每日送达率曲线', '#00d4aa')
    }
    if (priceRef.current) drawPriceTrends(priceRef.current, weeklyReport.priceTrends)
    if (radarRef.current && weeklyReport.messengerStats.length > 0) {
      const top = weeklyReport.messengerStats.slice(0, 3)
      drawRadar(radarRef.current, top.map(s => ({ name: s.name, attrs: s.attributes })), ['#ffd700', '#a855f7', '#60a5fa'])
    }
  }, [weeklyReport, routes])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-cinzel text-2xl font-bold text-arcane-200 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-gold-300" />
            邮递产业周报
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {weeklyReport ? `${weeklyReport.weekStart.slice(0, 10)} ~ ${weeklyReport.weekEnd.slice(0, 10)}` : '加载中...'}
          </p>
        </div>
        <button className="magic-btn-gold flex items-center gap-2" onClick={() => alert('PDF导出功能即将上线！')}>
          <Download className="w-4 h-4" /> 导出PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            <span className="section-title text-base">路线热力图</span>
          </div>
          <canvas ref={heatmapRef} width={600} height={320} className="w-full rounded-lg" />
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-emerald-glow" />
            <span className="section-title text-base">送达率曲线</span>
          </div>
          <canvas ref={curveRef} width={600} height={320} className="w-full rounded-lg" />
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-amber-glow" />
            <span className="section-title text-base">交易价格走势</span>
          </div>
          <canvas ref={priceRef} width={600} height={320} className="w-full rounded-lg" />
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <RadarIcon className="w-4 h-4 text-arcane-400" />
            <span className="section-title text-base">Top 3 信使属性雷达图</span>
          </div>
          <div className="flex gap-4">
            <canvas ref={radarRef} width={320} height={320} className="rounded-lg" />
            <div className="flex-1 space-y-2">
              {weeklyReport?.messengerStats.slice(0, 3).map((s, i) => {
                const colors = ['#ffd700', '#a855f7', '#60a5fa']
                return (
                  <div key={s.messengerId} className="glass-card p-3">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ background: colors[i] }} />
                      <span className={`font-semibold rarity-${s.rarity}`}>{s.name}</span>
                      <span className="text-xs text-slate-400 ml-auto">{s.deliveries}次投递</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">成功率 <span className="text-emerald-glow font-mono">{s.successRate}%</span></div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
