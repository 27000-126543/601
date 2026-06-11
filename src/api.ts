import type {
  DashboardData,
  PostOffice,
  Messenger,
  Route,
  Mail,
  TradeListing,
  Guild,
  GuildMember,
  LeaderboardEntry,
  WeeklyReport,
  SimulationResult,
} from './types'

const BASE = '/api/game'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  dashboard: () => request<DashboardData>('/dashboard'),

  getPostOffices: () => request<PostOffice[]>('/post-offices'),
  createPostOffice: (data: { name: string; ownerId: string; guildId?: string }) =>
    request<PostOffice>('/post-offices', { method: 'POST', body: JSON.stringify(data) }),
  upgradePostOffice: (id: string) =>
    request<PostOffice>(`/post-offices/${id}/upgrade`, { method: 'PUT' }),

  getMessengers: (status?: string) =>
    request<Messenger[]>(`/messengers${status ? `?status=${status}` : ''}`),
  recruitMessenger: (ownerId: string) =>
    request<Messenger>('/messengers/recruit', { method: 'POST', body: JSON.stringify({ ownerId }) }),
  equipMessenger: (id: string, equipment: { id: string; name: string; type: string; speedBonus: number; resistBonus: number; luckBonus: number }) =>
    request<Messenger>(`/messengers/${id}/equip`, { method: 'PUT', body: JSON.stringify({ equipment }) }),

  getRoutes: () => request<Route[]>('/routes'),
  createRoute: (data: { name: string; nodes: { name: string; x: number; y: number; type: string }[]; postOfficeId: string }) =>
    request<Route>('/routes', { method: 'POST', body: JSON.stringify(data) }),

  getMails: (status?: string) =>
    request<Mail[]>(`/mails${status ? `?status=${status}` : ''}`),
  sendMail: (data: { senderId: string; receiverId: string; messengerId: string; routeId: string }) =>
    request<Mail>('/mails/send', { method: 'POST', body: JSON.stringify(data) }),
  rescueMail: (id: string, messengerId?: string) =>
    request<Mail>(`/mails/${id}/rescue`, { method: 'PUT', body: JSON.stringify({ messengerId }) }),
  rerouteMail: (id: string, routeId?: string) =>
    request<Mail>(`/mails/${id}/reroute`, { method: 'PUT', body: JSON.stringify({ routeId }) }),

  getTradeListings: () => request<TradeListing[]>('/trade/listings'),
  listTradeItem: (data: { itemType: string; itemId: string; itemName: string; sellerId: string; price: number }) =>
    request<TradeListing>('/trade/list', { method: 'POST', body: JSON.stringify(data) }),
  buyTradeItem: (id: string, buyerId: string) =>
    request<{ success: boolean }>(`/trade/buy/${id}`, { method: 'POST', body: JSON.stringify({ buyerId }) }),
  getPriceTrends: () =>
    request<{ itemType: string; date: string; avgPrice: number; volume: number }[]>('/trade/price-trends'),

  getGuild: () => request<Guild>('/guild'),
  contributeGuild: (playerId: string, material: string, amount: number) =>
    request<Guild>('/guild/contribute', { method: 'POST', body: JSON.stringify({ playerId, material, amount }) }),
  getGuildMembers: () => request<GuildMember[]>('/guild/members'),

  getLeaderboard: (type: 'mail-volume' | 'delivery-rate' | 'post-office-level') =>
    request<LeaderboardEntry[]>(`/leaderboard/${type}`),

  getWeeklyReport: () => request<WeeklyReport>('/reports/weekly'),

  simulate: () => request<SimulationResult>('/simulate', { method: 'POST' }),
}
