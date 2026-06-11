import { useGameStore } from '@/store'
import type { LeaderboardEntry } from '@/types'
import { Trophy, Crown, ArrowUp, ArrowDown, Minus, Mail, CheckCircle, Building2 } from 'lucide-react'
import { useEffect, useState } from 'react'

type TabType = 'volume' | 'rate' | 'level'

const TABS: { key: TabType; label: string; icon: typeof Mail }[] = [
  { key: 'volume', label: '邮件总量', icon: Mail },
  { key: 'rate', label: '送达率', icon: CheckCircle },
  { key: 'level', label: '邮局等级', icon: Building2 },
]

function TrendIcon({ trend }: { trend: LeaderboardEntry['trend'] }) {
  if (trend === 'up') return <ArrowUp className="w-3 h-3 text-emerald-glow" />
  if (trend === 'down') return <ArrowDown className="w-3 h-3 text-crimson-glow" />
  return <Minus className="w-3 h-3 text-slate-500" />
}

function Podium({ entry, place }: { entry: LeaderboardEntry; place: 1 | 2 | 3 }) {
  const medals = [
    { bg: 'from-yellow-600 to-yellow-800', border: 'border-gold-300', text: 'text-gold-300', height: 'h-40', name: '🥇 冠军' },
    { bg: 'from-slate-400 to-slate-600', border: 'border-slate-400', text: 'text-slate-200', height: 'h-32', name: '🥈 亚军' },
    { bg: 'from-amber-700 to-amber-900', border: 'border-amber-600', text: 'text-amber-400', height: 'h-28', name: '🥉 季军' },
  ][place - 1]

  return (
    <div className="flex flex-col items-center justify-end animate-scale-in" style={{ animationDelay: `${place * 80}ms` }}>
      {place === 1 && <Crown className="w-10 h-10 text-gold-300 mb-2 animate-float" />}
      <div className={`glass-card p-4 w-40 flex flex-col items-center justify-center border-2 ${medals.border} ${place === 1 ? 'animate-pulse-glow' : ''} ${medals.height}`}>
        <span className="text-xs text-slate-400 mb-1">{medals.name}</span>
        <span className={`font-cinzel font-bold text-lg ${medals.text} text-center`}>{entry.playerName}</span>
        <div className="flex items-center gap-1 mt-2">
          <span className="stat-value text-xl">{entry.value}</span>
          <TrendIcon trend={entry.trend} />
        </div>
      </div>
    </div>
  )
}

export default function Leaderboard() {
  const [tab, setTab] = useState<TabType>('volume')
  const { leaderboardVolume, leaderboardRate, leaderboardLevel, fetchLeaderboard } = useGameStore()

  useEffect(() => {
    fetchLeaderboard('mail-volume')
    fetchLeaderboard('delivery-rate')
    fetchLeaderboard('post-office-level')
  }, [fetchLeaderboard])

  const currentData =
    tab === 'volume' ? leaderboardVolume
    : tab === 'rate' ? leaderboardRate
    : leaderboardLevel

  const unit = tab === 'rate' ? '%' : tab === 'level' ? ' 级' : ' 封'
  const Icon = TABS.find(t => t.key === tab)?.icon ?? Trophy

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="font-cinzel text-2xl font-bold text-arcane-200 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-gold-300" />
          全服排行榜
        </h1>
        <p className="text-sm text-slate-400 mt-1">魔法世界最强邮局局长荣耀榜</p>
      </div>

      <div className="glass-card p-1 inline-flex gap-1">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
              tab === t.key
                ? 'bg-arcane-600 text-white shadow-lg shadow-arcane-600/30'
                : 'text-slate-400 hover:text-arcane-200'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {currentData.length > 0 && (
        <div className="glass-card p-8">
          <div className="flex items-end justify-center gap-6 mb-8">
            {currentData[1] && <Podium entry={currentData[1]} place={2} />}
            {currentData[0] && <Podium entry={currentData[0]} place={1} />}
            {currentData[2] && <Podium entry={currentData[2]} place={3} />}
          </div>

          <div className="space-y-2">
            {currentData.slice(3).map((entry) => (
              <div
                key={entry.playerId}
                className="flex items-center gap-4 p-3 rounded-lg bg-mystic-surface/40 hover:bg-mystic-surface/80 transition-colors border border-transparent hover:border-mystic-border"
              >
                <span className="w-10 text-center font-mono text-slate-500 text-lg">
                  {entry.rank}
                </span>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-arcane-700 to-arcane-900 flex items-center justify-center border border-arcane-600/30">
                  <Icon className="w-4 h-4 text-arcane-300" />
                </div>
                <span className="flex-1 font-medium text-slate-200">{entry.playerName}</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-lg text-gold-300">
                    {entry.value}{unit}
                  </span>
                  <TrendIcon trend={entry.trend} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
