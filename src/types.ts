export interface Player {
  id: string
  name: string
  reputation: number
  points: number
  guildId?: string
}

export interface PostOffice {
  id: string
  name: string
  level: number
  capacity: number
  speedBonus: number
  deliveryBonus: number
  ownerId: string
  guildId?: string
}

export interface Equipment {
  id: string
  name: string
  type: 'boots' | 'cloak' | 'amulet' | 'scroll'
  speedBonus: number
  resistBonus: number
  luckBonus: number
}

export interface Messenger {
  id: string
  name: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  speed: number
  endurance: number
  magicResist: number
  luck: number
  equipment: Equipment[]
  ownerId: string
  status: 'idle' | 'delivering' | 'rescuing'
}

export interface RouteNode {
  id: string
  name: string
  x: number
  y: number
  type: 'post_office' | 'waypoint' | 'teleport_tower'
}

export interface Route {
  id: string
  name: string
  nodes: RouteNode[]
  totalDistance: number
  baseTime: number
  baseRisk: number
  postOfficeId: string
}

export interface MailEvent {
  id: string
  mailId: string
  type: 'storm' | 'bandit' | 'magic_surge' | 'lost'
  description: string
  impact: number
  resolvedAt?: string
  resolution?: 'rescue' | 'reroute' | 'scroll'
}

export interface DeliveryScore {
  timeliness: number
  completeness: number
  totalPoints: number
  stampsEarned: Stamp[]
  reputationChange: number
}

export interface Mail {
  id: string
  senderId: string
  receiverId: string
  messengerId: string
  routeId: string
  status: 'pending' | 'in_transit' | 'event' | 'rescuing' | 'delivered' | 'failed'
  currentX: number
  currentY: number
  progress: number
  estimatedTime: number
  remainingTime: number
  riskProbability: number
  events: MailEvent[]
  score?: DeliveryScore
  createdAt: string
}

export interface Stamp {
  id: string
  name: string
  rarity: string
  description: string
}

export interface GuildMember {
  playerId: string
  contribution: number
  online: boolean
  name?: string
  reputation?: number
  points?: number
}

export interface JointPostOffice {
  id: string
  level: number
  speedBonus: number
  deliveryBonus: number
  upgradeReq: { material: string; required: number; current: number }[]
}

export interface TeleportTower {
  id: string
  level: number
  rangeBonus: number
  upgradeReq: { material: string; required: number; current: number }[]
}

export interface Guild {
  id: string
  name: string
  level: number
  members: GuildMember[]
  jointPostOffices: JointPostOffice[]
  teleportTowers: TeleportTower[]
}

export interface TradeListing {
  id: string
  itemType: 'messenger' | 'scroll'
  itemId: string
  itemName: string
  sellerId: string
  price: number
  suggestedMin: number
  suggestedMax: number
  avgPrice7d: number
  createdAt: string
}

export interface TradeHistory {
  id: string
  itemType: string
  itemName: string
  price: number
  buyerId: string
  sellerId: string
  tradedAt: string
}

export interface LeaderboardEntry {
  rank: number
  playerId: string
  playerName: string
  value: number
  trend: 'up' | 'down' | 'same'
}

export interface ActivityLog {
  id: string
  type: string
  description: string
  timestamp: string
}

export interface DashboardData {
  totalMails: number
  deliveryRate: number
  activeMessengers: number
  pointsToday: number
  recentActivity: ActivityLog[]
}

export interface WeeklyReport {
  weekStart: string
  weekEnd: string
  routeHeatmap: { routeId: string; routeName: string; frequency: number }[]
  deliveryRateCurve: { date: string; rate: number }[]
  priceTrends: { itemType: string; date: string; avgPrice: number; volume: number }[]
  messengerStats: {
    messengerId: string
    name: string
    rarity: string
    attributes: { speed: number; endurance: number; magicResist: number; luck: number }
    deliveries: number
    successRate: number
  }[]
}

export interface SimulationResult {
  processedMails: number
  eventsTriggered: MailEvent[]
  deliveriesCompleted: string[]
  deliveriesFailed: string[]
}
