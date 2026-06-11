import { useGameStore } from '@/store'
import type { Messenger, PostOffice as PostOfficeType, Route } from '@/types'
import { rarityLabel, statusLabel, statusColor, formatTime } from '@/utils/helpers'
import { Building2, Users, Zap, Shield, Plus, Send, ChevronUp, Swords } from 'lucide-react'
import { useState } from 'react'

const ATTR_MAX = 50

const attrConfig = [
  { key: 'speed' as const, label: '速度', color: 'bg-blue-500' },
  { key: 'endurance' as const, label: '耐力', color: 'bg-emerald-500' },
  { key: 'magicResist' as const, label: '魔法抗性', color: 'bg-purple-500' },
  { key: 'luck' as const, label: '运气', color: 'bg-yellow-500' },
]

const mockPlayers = [
  { id: 'p1', name: '艾尔文' },
  { id: 'p2', name: '莉娜' },
  { id: 'p3', name: '加里安' },
  { id: 'p4', name: '瑟琳娜' },
  { id: 'p5', name: '达克豪斯' },
]

function PostOfficeCard({ po, onUpgrade }: { po: PostOfficeType; onUpgrade: (id: string) => void }) {
  return (
    <div className="glass-card-hover p-5 flex flex-col gap-4 rarity-border-${po.guildId ? 'epic' : 'common'}">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-arcane-600/30 border border-arcane-500/30">
            <Building2 className="w-5 h-5 text-arcane-300" />
          </div>
          <div>
            <h3 className="font-cinzel text-base font-semibold text-arcane-100">{po.name}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-gold-300 bg-gold-300/10 px-2 py-0.5 rounded-full">
              Lv.{po.level}
            </span>
          </div>
        </div>
        {po.guildId && (
          <span className="flex items-center gap-1 text-xs text-arcane-300 bg-arcane-500/10 px-2 py-1 rounded-full border border-arcane-500/20">
            <Shield className="w-3 h-3" />
            公会
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="text-center">
          <div className="stat-value text-lg">{po.capacity}</div>
          <div className="stat-label">容量</div>
        </div>
        <div className="text-center">
          <div className="stat-value text-lg flex items-center justify-center gap-1">
            <Zap className="w-3 h-3" />
            {po.speedBonus}%
          </div>
          <div className="stat-label">速度加成</div>
        </div>
        <div className="text-center">
          <div className="stat-value text-lg flex items-center justify-center gap-1">
            <Shield className="w-3 h-3" />
            {po.deliveryBonus}%
          </div>
          <div className="stat-label">投递加成</div>
        </div>
      </div>

      <button
        onClick={() => onUpgrade(po.id)}
        className="magic-btn flex items-center justify-center gap-2 w-full"
      >
        <ChevronUp className="w-4 h-4" />
        升级
      </button>
    </div>
  )
}

function MessengerCard({ messenger }: { messenger: Messenger }) {
  return (
    <div className={`glass-card-hover p-5 rarity-border-${messenger.rarity}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`flex items-center justify-center w-10 h-10 rounded-lg bg-mystic-border rarity-${messenger.rarity}`}>
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className={`font-cinzel text-base font-semibold rarity-${messenger.rarity}`}>
              {messenger.name}
            </h3>
            <span className={`text-xs rarity-${messenger.rarity} bg-mystic-border/50 px-2 py-0.5 rounded-full`}>
              {rarityLabel(messenger.rarity)}
            </span>
          </div>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full ${
          messenger.status === 'idle'
            ? 'bg-emerald-500/20 text-emerald-glow'
            : 'bg-blue-500/20 text-blue-400'
        }`}>
          {statusLabel(messenger.status)}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        {attrConfig.map(({ key, label, color }) => {
          const val = messenger[key]
          const pct = Math.min((val / ATTR_MAX) * 100, 100)
          return (
            <div key={key}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400">{label}</span>
                <span className="font-mono text-slate-300">{val}</span>
              </div>
              <div className="progress-bar">
                <div
                  className={`progress-fill ${color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {messenger.equipment.length > 0 && (
        <div className="border-t border-mystic-border pt-3">
          <p className="text-xs text-slate-500 mb-2">装备</p>
          <div className="flex flex-wrap gap-2">
            {messenger.equipment.map((eq) => (
              <span
                key={eq.id}
                className="text-xs bg-arcane-600/20 text-arcane-200 px-2 py-1 rounded border border-arcane-500/20"
              >
                {eq.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function RouteRow({ route }: { route: Route }) {
  return (
    <div className="glass-card-hover p-4 flex items-center gap-5">
      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-arcane-600/20 border border-arcane-500/20">
        <Swords className="w-4 h-4 text-arcane-300" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-cinzel text-sm font-semibold text-arcane-100 truncate">{route.name}</h4>
        <span className="text-xs text-slate-500">{route.nodes.length} 个节点</span>
      </div>
      <div className="flex items-center gap-5 text-sm">
        <div className="text-center">
          <div className="font-mono text-slate-200">{route.totalDistance}</div>
          <div className="stat-label">距离</div>
        </div>
        <div className="text-center">
          <div className="font-mono text-blue-300">{formatTime(route.baseTime)}</div>
          <div className="stat-label">基础时间</div>
        </div>
        <div className="text-center">
          <div className="font-mono text-amber-300">{(route.baseRisk * 100).toFixed(0)}%</div>
          <div className="stat-label">基础风险</div>
        </div>
      </div>
    </div>
  )
}

function SendMailModal({
  messengers,
  routes,
  onClose,
  onSend,
}: {
  messengers: Messenger[]
  routes: Route[]
  onClose: () => void
  onSend: (receiverId: string, messengerId: string, routeId: string) => void
}) {
  const [receiverId, setReceiverId] = useState('')
  const [messengerId, setMessengerId] = useState('')
  const [routeId, setRouteId] = useState('')

  const idleMessengers = messengers.filter((m) => m.status === 'idle')
  const selectedRoute = routes.find((r) => r.id === routeId)
  const selectedMessenger = messengers.find((m) => m.id === messengerId)

  const estimatedTime = selectedRoute
    ? selectedRoute.baseTime / (1 + (selectedMessenger ? selectedMessenger.speed * 0.02 : 0))
    : 0
  const estimatedRisk = selectedRoute ? selectedRoute.baseRisk : 0

  const canSend = receiverId && messengerId && routeId

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-card w-full max-w-md p-6 animate-scale-in">
        <div className="flex items-center justify-between mb-5">
          <h2 className="section-title flex items-center gap-2">
            <Send className="w-5 h-5" />
            发送邮件
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors text-lg leading-none"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="stat-label block mb-1.5">收件人</label>
            <select
              value={receiverId}
              onChange={(e) => setReceiverId(e.target.value)}
              className="w-full bg-mystic-surface border border-mystic-border rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-arcane-500/50"
            >
              <option value="">选择收件人</option>
              {mockPlayers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="stat-label block mb-1.5">信使</label>
            <select
              value={messengerId}
              onChange={(e) => setMessengerId(e.target.value)}
              className="w-full bg-mystic-surface border border-mystic-border rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-arcane-500/50"
            >
              <option value="">选择信使</option>
              {idleMessengers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({rarityLabel(m.rarity)})
                </option>
              ))}
            </select>
            {idleMessengers.length === 0 && (
              <p className="text-xs text-crimson-glow mt-1">没有空闲的信使</p>
            )}
          </div>

          <div>
            <label className="stat-label block mb-1.5">路线</label>
            <select
              value={routeId}
              onChange={(e) => setRouteId(e.target.value)}
              className="w-full bg-mystic-surface border border-mystic-border rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-arcane-500/50"
            >
              <option value="">选择路线</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          {selectedRoute && (
            <div className="glass-card p-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">预计时间</span>
                <span className="font-mono text-blue-300">{formatTime(estimatedTime)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">预计风险</span>
                <span className="font-mono text-amber-300">{(estimatedRisk * 100).toFixed(0)}%</span>
              </div>
              {selectedMessenger && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">速度加成</span>
                  <span className="font-mono text-emerald-glow">+{selectedMessenger.speed * 2}%</span>
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => {
              if (canSend) {
                onSend(receiverId, messengerId, routeId)
                onClose()
              }
            }}
            disabled={!canSend}
            className={`magic-btn-gold w-full flex items-center justify-center gap-2 ${
              !canSend ? 'opacity-40 cursor-not-allowed' : ''
            }`}
          >
            <Send className="w-4 h-4" />
            确认发送
          </button>
        </div>
      </div>
    </div>
  )
}

export default function PostOffice() {
  const {
    postOffices,
    messengers,
    routes,
    mails,
    createPostOffice,
    upgradePostOffice,
    recruitMessenger,
    sendMail,
    currentPlayerId,
  } = useGameStore()

  const [showSendModal, setShowSendModal] = useState(false)

  const availablePlayers = mockPlayers.filter((p) => p.id !== currentPlayerId)

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="font-cinzel text-2xl font-bold text-arcane-100 flex items-center gap-3">
          <Building2 className="w-7 h-7 text-arcane-400" />
          邮局管理
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => createPostOffice(`新邮局 ${postOffices.length + 1}`)}
            className="magic-btn flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            建造邮局
          </button>
          <button
            onClick={() => setShowSendModal(true)}
            className="magic-btn-gold flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            发送邮件
          </button>
        </div>
      </div>

      <section>
        <h2 className="section-title mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-arcane-400" />
          邮局
        </h2>
        {postOffices.length === 0 ? (
          <div className="glass-card p-8 text-center text-slate-500">
            暂无邮局，点击「建造邮局」开始
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {postOffices.map((po) => (
              <PostOfficeCard key={po.id} po={po} onUpgrade={upgradePostOffice} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title flex items-center gap-2">
            <Users className="w-5 h-5 text-arcane-400" />
            信使
          </h2>
          <button
            onClick={() => recruitMessenger()}
            className="magic-btn flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            招募信使
          </button>
        </div>
        {messengers.length === 0 ? (
          <div className="glass-card p-8 text-center text-slate-500">
            暂无信使，点击「招募信使」开始
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {messengers.map((m) => (
              <MessengerCard key={m.id} messenger={m} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="section-title mb-4 flex items-center gap-2">
          <Swords className="w-5 h-5 text-arcane-400" />
          路线
        </h2>
        {routes.length === 0 ? (
          <div className="glass-card p-8 text-center text-slate-500">
            暂无路线
          </div>
        ) : (
          <div className="space-y-3">
            {routes.map((r) => (
              <RouteRow key={r.id} route={r} />
            ))}
          </div>
        )}
      </section>

      {showSendModal && (
        <SendMailModal
          messengers={messengers}
          routes={routes}
          onClose={() => setShowSendModal(false)}
          onSend={sendMail}
        />
      )}
    </div>
  )
}
