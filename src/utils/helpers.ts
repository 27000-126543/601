import type { Mail, MailEvent, Messenger, Route } from '@/types'

export function rarityLabel(r: string): string {
  const m: Record<string, string> = {
    common: '普通',
    rare: '稀有',
    epic: '史诗',
    legendary: '传说',
  }
  return m[r] ?? r
}

export function statusLabel(s: string): string {
  const m: Record<string, string> = {
    pending: '待发送',
    in_transit: '运输中',
    event: '事件中',
    rescuing: '救援中',
    delivered: '已送达',
    failed: '已失败',
    idle: '空闲',
    delivering: '投递中',
  }
  return m[s] ?? s
}

export function statusColor(s: string): string {
  const m: Record<string, string> = {
    pending: 'text-slate-400',
    in_transit: 'text-blue-400',
    event: 'text-amber-glow',
    rescuing: 'text-amber-glow',
    delivered: 'text-emerald-glow',
    failed: 'text-crimson-glow',
    idle: 'text-emerald-glow',
    delivering: 'text-blue-400',
  }
  return m[s] ?? 'text-slate-400'
}

export function statusBg(s: string): string {
  const m: Record<string, string> = {
    pending: 'bg-slate-500/20 text-slate-300',
    in_transit: 'bg-blue-500/20 text-blue-300',
    event: 'bg-amber-500/20 text-amber-300',
    rescuing: 'bg-amber-500/20 text-amber-300',
    delivered: 'bg-emerald-500/20 text-emerald-300',
    failed: 'bg-red-500/20 text-red-300',
  }
  return m[s] ?? 'bg-slate-500/20 text-slate-300'
}

export function eventTypeLabel(t: string): string {
  const m: Record<string, string> = {
    storm: '风暴',
    bandit: '劫匪',
    magic_surge: '魔力涌动',
    lost: '迷路',
  }
  return m[t] ?? t
}

export function eventTypeIcon(t: string): string {
  const m: Record<string, string> = {
    storm: '⛈',
    bandit: '⚔',
    magic_surge: '🌀',
    lost: '🌫',
  }
  return m[t] ?? '❓'
}

export function formatTime(hours: number): string {
  if (hours < 1) return `${Math.round(hours * 60)}分钟`
  return `${hours.toFixed(1)}小时`
}

export function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return '刚刚'
  if (mins < 60) return `${mins}分钟前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}小时前`
  return `${Math.floor(hours / 24)}天前`
}

export function getMessengerName(id: string, messengers: Messenger[]): string {
  return messengers.find(m => m.id === id)?.name ?? id
}

export function getRouteName(id: string, routes: Route[]): string {
  return routes.find(r => r.id === id)?.name ?? id
}

export function mailProgressColor(progress: number, status: string): string {
  if (status === 'failed') return 'bg-red-500'
  if (status === 'event') return 'bg-amber-500'
  if (progress >= 0.8) return 'bg-emerald-500'
  if (progress >= 0.4) return 'bg-blue-500'
  return 'bg-arcane-500'
}

export function getPlayerName(id: string, players: { id: string; name: string }[]): string {
  return players.find(p => p.id === id)?.name ?? id
}

export function isMailInDanger(mail: Mail): boolean {
  return mail.status === 'event' || mail.riskProbability > 0.4
}
