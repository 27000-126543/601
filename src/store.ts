import { create } from 'zustand'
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
} from './types'
import { api } from './api'

interface GameStore {
  currentPlayerId: string
  dashboard: DashboardData | null
  postOffices: PostOffice[]
  messengers: Messenger[]
  routes: Route[]
  mails: Mail[]
  tradeListings: TradeListing[]
  guild: Guild | null
  guildMembers: GuildMember[]
  leaderboardVolume: LeaderboardEntry[]
  leaderboardRate: LeaderboardEntry[]
  leaderboardLevel: LeaderboardEntry[]
  weeklyReport: WeeklyReport | null
  priceTrends: { itemType: string; date: string; avgPrice: number; volume: number }[]
  loading: boolean
  simulating: boolean

  setCurrentPlayer: (id: string) => void
  fetchDashboard: () => Promise<void>
  fetchPostOffices: () => Promise<void>
  fetchMessengers: () => Promise<void>
  fetchRoutes: () => Promise<void>
  fetchMails: () => Promise<void>
  fetchTradeListings: () => Promise<void>
  fetchGuild: () => Promise<void>
  fetchGuildMembers: () => Promise<void>
  fetchLeaderboard: (type: 'mail-volume' | 'delivery-rate' | 'post-office-level') => Promise<void>
  fetchWeeklyReport: () => Promise<void>
  fetchPriceTrends: () => Promise<void>
  createPostOffice: (name: string) => Promise<void>
  upgradePostOffice: (id: string) => Promise<void>
  recruitMessenger: () => Promise<void>
  sendMail: (receiverId: string, messengerId: string, routeId: string) => Promise<void>
  rescueMail: (mailId: string, messengerId?: string) => Promise<void>
  rerouteMail: (mailId: string, routeId?: string) => Promise<void>
  buyTradeItem: (listingId: string) => Promise<void>
  contributeGuild: (material: string, amount: number) => Promise<void>
  simulateTick: () => Promise<void>
  fetchAll: () => Promise<void>
}

export const useGameStore = create<GameStore>((set, get) => ({
  currentPlayerId: 'p1',
  dashboard: null,
  postOffices: [],
  messengers: [],
  routes: [],
  mails: [],
  tradeListings: [],
  guild: null,
  guildMembers: [],
  leaderboardVolume: [],
  leaderboardRate: [],
  leaderboardLevel: [],
  weeklyReport: null,
  priceTrends: [],
  loading: false,
  simulating: false,

  setCurrentPlayer: (id) => set({ currentPlayerId: id }),

  fetchDashboard: async () => {
    const data = await api.dashboard()
    set({ dashboard: data })
  },

  fetchPostOffices: async () => {
    const data = await api.getPostOffices()
    set({ postOffices: data })
  },

  fetchMessengers: async () => {
    const data = await api.getMessengers()
    set({ messengers: data })
  },

  fetchRoutes: async () => {
    const data = await api.getRoutes()
    set({ routes: data })
  },

  fetchMails: async () => {
    const data = await api.getMails()
    set({ mails: data })
  },

  fetchTradeListings: async () => {
    const data = await api.getTradeListings()
    set({ tradeListings: data })
  },

  fetchGuild: async () => {
    const data = await api.getGuild()
    set({ guild: data })
  },

  fetchGuildMembers: async () => {
    const data = await api.getGuildMembers()
    set({ guildMembers: data })
  },

  fetchLeaderboard: async (type) => {
    const data = await api.getLeaderboard(type)
    if (type === 'mail-volume') set({ leaderboardVolume: data })
    else if (type === 'delivery-rate') set({ leaderboardRate: data })
    else set({ leaderboardLevel: data })
  },

  fetchWeeklyReport: async () => {
    const data = await api.getWeeklyReport()
    set({ weeklyReport: data })
  },

  fetchPriceTrends: async () => {
    const data = await api.getPriceTrends()
    set({ priceTrends: data })
  },

  createPostOffice: async (name) => {
    await api.createPostOffice({ name, ownerId: get().currentPlayerId })
    await get().fetchPostOffices()
  },

  upgradePostOffice: async (id) => {
    await api.upgradePostOffice(id)
    await get().fetchPostOffices()
  },

  recruitMessenger: async () => {
    await api.recruitMessenger(get().currentPlayerId)
    await get().fetchMessengers()
  },

  sendMail: async (receiverId, messengerId, routeId) => {
    await api.sendMail({
      senderId: get().currentPlayerId,
      receiverId,
      messengerId,
      routeId,
    })
    await get().fetchMails()
    await get().fetchMessengers()
  },

  rescueMail: async (mailId, messengerId) => {
    await api.rescueMail(mailId, messengerId)
    await get().fetchMails()
    await get().fetchMessengers()
  },

  rerouteMail: async (mailId, routeId) => {
    await api.rerouteMail(mailId, routeId)
    await get().fetchMails()
  },

  buyTradeItem: async (listingId) => {
    await api.buyTradeItem(listingId, get().currentPlayerId)
    await get().fetchTradeListings()
  },

  contributeGuild: async (material, amount) => {
    await api.contributeGuild(get().currentPlayerId, material, amount)
    await get().fetchGuild()
  },

  simulateTick: async () => {
    set({ simulating: true })
    try {
      await api.simulate()
      await Promise.all([
        get().fetchMails(),
        get().fetchMessengers(),
        get().fetchDashboard(),
      ])
    } finally {
      set({ simulating: false })
    }
  },

  fetchAll: async () => {
    set({ loading: true })
    try {
      await Promise.all([
        get().fetchDashboard(),
        get().fetchPostOffices(),
        get().fetchMessengers(),
        get().fetchRoutes(),
        get().fetchMails(),
        get().fetchTradeListings(),
        get().fetchGuild(),
      ])
    } finally {
      set({ loading: false })
    }
  },
}))
