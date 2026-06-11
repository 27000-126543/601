import { v4 as uuidv4 } from 'uuid'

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

export interface RouteHeatmapEntry {
  routeId: string
  routeName: string
  frequency: number
}

export interface DeliveryRatePoint {
  date: string
  rate: number
}

export interface PriceTrendPoint {
  itemType: string
  date: string
  avgPrice: number
  volume: number
}

export interface MessengerStatEntry {
  messengerId: string
  name: string
  rarity: string
  attributes: { speed: number; endurance: number; magicResist: number; luck: number }
  deliveries: number
  successRate: number
}

export interface WeeklyReport {
  weekStart: string
  weekEnd: string
  routeHeatmap: RouteHeatmapEntry[]
  deliveryRateCurve: DeliveryRatePoint[]
  priceTrends: PriceTrendPoint[]
  messengerStats: MessengerStatEntry[]
}

export interface ActivityLog {
  id: string
  type: string
  description: string
  timestamp: string
}

export const players: Player[] = [
  { id: 'p1', name: '云行者·凌风', reputation: 850, points: 12400, guildId: 'g1' },
  { id: 'p2', name: '星辉·月影', reputation: 720, points: 9800, guildId: 'g1' },
  { id: 'p3', name: '龙脉·霜心', reputation: 930, points: 15600, guildId: 'g1' },
  { id: 'p4', name: '暗夜·幽兰', reputation: 560, points: 7200 },
  { id: 'p5', name: '天羽·晨曦', reputation: 680, points: 8500 },
]

export const postOffices: PostOffice[] = [
  {
    id: 'po1', name: '龙息镇驿站', level: 3, capacity: 20, speedBonus: 0.15,
    deliveryBonus: 0.1, ownerId: 'p1', guildId: 'g1',
  },
  {
    id: 'po2', name: '星光城总局', level: 5, capacity: 50, speedBonus: 0.25,
    deliveryBonus: 0.2, ownerId: 'p3', guildId: 'g1',
  },
  {
    id: 'po3', name: '霜月塔分局', level: 2, capacity: 12, speedBonus: 0.08,
    deliveryBonus: 0.05, ownerId: 'p4',
  },
]

export const equipments: Equipment[] = [
  { id: 'eq1', name: '疾风之靴', type: 'boots', speedBonus: 8, resistBonus: 0, luckBonus: 2 },
  { id: 'eq2', name: '暗影斗篷', type: 'cloak', speedBonus: 2, resistBonus: 6, luckBonus: 3 },
  { id: 'eq3', name: '星辰护符', type: 'amulet', speedBonus: 0, resistBonus: 10, luckBonus: 5 },
  { id: 'eq4', name: '传送卷轴', type: 'scroll', speedBonus: 15, resistBonus: 0, luckBonus: 0 },
  { id: 'eq5', name: '龙鳞战靴', type: 'boots', speedBonus: 12, resistBonus: 4, luckBonus: 1 },
  { id: 'eq6', name: '幽冥披风', type: 'cloak', speedBonus: 5, resistBonus: 9, luckBonus: 4 },
  { id: 'eq7', name: '命运之坠', type: 'amulet', speedBonus: 3, resistBonus: 3, luckBonus: 12 },
  { id: 'eq8', name: '破空卷轴', type: 'scroll', speedBonus: 20, resistBonus: 2, luckBonus: 0 },
]

export const messengers: Messenger[] = [
  {
    id: 'm1', name: '影翼', rarity: 'legendary', speed: 45, endurance: 38,
    magicResist: 42, luck: 35, equipment: [equipments[0], equipments[2]],
    ownerId: 'p1', status: 'delivering',
  },
  {
    id: 'm2', name: '霜牙', rarity: 'epic', speed: 38, endurance: 40,
    magicResist: 30, luck: 28, equipment: [equipments[1]],
    ownerId: 'p1', status: 'idle',
  },
  {
    id: 'm3', name: '星尘', rarity: 'epic', speed: 42, endurance: 32,
    magicResist: 35, luck: 25, equipment: [equipments[3]],
    ownerId: 'p2', status: 'delivering',
  },
  {
    id: 'm4', name: '雷翎', rarity: 'rare', speed: 30, endurance: 28,
    magicResist: 20, luck: 22, equipment: [equipments[4]],
    ownerId: 'p2', status: 'idle',
  },
  {
    id: 'm5', name: '月隐', rarity: 'rare', speed: 28, endurance: 35,
    magicResist: 25, luck: 30, equipment: [],
    ownerId: 'p3', status: 'delivering',
  },
  {
    id: 'm6', name: '风语', rarity: 'common', speed: 20, endurance: 22,
    magicResist: 15, luck: 18, equipment: [equipments[5]],
    ownerId: 'p3', status: 'idle',
  },
  {
    id: 'm7', name: '夜行者', rarity: 'common', speed: 22, endurance: 25,
    magicResist: 18, luck: 20, equipment: [],
    ownerId: 'p4', status: 'idle',
  },
  {
    id: 'm8', name: '焰羽', rarity: 'rare', speed: 32, endurance: 30,
    magicResist: 22, luck: 26, equipment: [equipments[6]],
    ownerId: 'p5', status: 'delivering',
  },
]

export const routes: Route[] = [
  {
    id: 'r1', name: '龙息—星光大道', totalDistance: 120, baseTime: 8, baseRisk: 0.15,
    postOfficeId: 'po1',
    nodes: [
      { id: 'n1', name: '龙息镇', x: 100, y: 200, type: 'post_office' },
      { id: 'n2', name: '暗影林入口', x: 150, y: 180, type: 'waypoint' },
      { id: 'n3', name: '月光湖畔', x: 200, y: 150, type: 'waypoint' },
      { id: 'n4', name: '星光城', x: 300, y: 100, type: 'post_office' },
    ],
  },
  {
    id: 'r2', name: '星光—霜月秘径', totalDistance: 85, baseTime: 6, baseRisk: 0.2,
    postOfficeId: 'po2',
    nodes: [
      { id: 'n5', name: '星光城', x: 300, y: 100, type: 'post_office' },
      { id: 'n6', name: '水晶桥', x: 280, y: 160, type: 'waypoint' },
      { id: 'n7', name: '传送塔·北', x: 260, y: 220, type: 'teleport_tower' },
      { id: 'n8', name: '霜月塔', x: 240, y: 280, type: 'post_office' },
    ],
  },
  {
    id: 'r3', name: '霜月—龙息山道', totalDistance: 150, baseTime: 10, baseRisk: 0.25,
    postOfficeId: 'po3',
    nodes: [
      { id: 'n9', name: '霜月塔', x: 240, y: 280, type: 'post_office' },
      { id: 'n10', name: '冰封峡谷', x: 200, y: 300, type: 'waypoint' },
      { id: 'n11', name: '巨龙隘口', x: 150, y: 280, type: 'waypoint' },
      { id: 'n12', name: '熔岩温泉', x: 120, y: 240, type: 'waypoint' },
      { id: 'n13', name: '龙息镇', x: 100, y: 200, type: 'post_office' },
    ],
  },
  {
    id: 'r4', name: '星光—天际传送线', totalDistance: 60, baseTime: 3, baseRisk: 0.08,
    postOfficeId: 'po2',
    nodes: [
      { id: 'n14', name: '星光城', x: 300, y: 100, type: 'post_office' },
      { id: 'n15', name: '传送塔·东', x: 350, y: 80, type: 'teleport_tower' },
      { id: 'n16', name: '天际驿站', x: 400, y: 60, type: 'post_office' },
    ],
  },
  {
    id: 'r5', name: '暗影林穿越', totalDistance: 95, baseTime: 7, baseRisk: 0.3,
    postOfficeId: 'po1',
    nodes: [
      { id: 'n17', name: '龙息镇', x: 100, y: 200, type: 'post_office' },
      { id: 'n18', name: '枯木哨站', x: 80, y: 250, type: 'waypoint' },
      { id: 'n19', name: '暗影之心', x: 60, y: 300, type: 'waypoint' },
      { id: 'n20', name: '幽灵渡口', x: 90, y: 340, type: 'waypoint' },
      { id: 'n21', name: '深渊驿站', x: 130, y: 360, type: 'post_office' },
    ],
  },
]

export const stamps: Stamp[] = [
  { id: 's1', name: '龙息印记', rarity: 'common', description: '龙息镇驿站特制邮戳' },
  { id: 's2', name: '星光之证', rarity: 'rare', description: '星光城总局限量邮戳' },
  { id: 's3', name: '霜月寒章', rarity: 'epic', description: '霜月塔冰雪封印邮戳' },
  { id: 's4', name: '暗影幽灵印', rarity: 'legendary', description: '穿越暗影林的勇者证明' },
  { id: 's5', name: '风暴行者章', rarity: 'rare', description: '在风暴中成功投递的荣誉' },
  { id: 's6', name: '神速之戳', rarity: 'epic', description: '提前到达的极速投递认证' },
]

const now = new Date()
const hour = (h: number) => new Date(now.getTime() - h * 3600000).toISOString()

export const mails: Mail[] = [
  {
    id: 'mail1', senderId: 'p1', receiverId: 'p3', messengerId: 'm1', routeId: 'r1',
    status: 'in_transit', currentX: 200, currentY: 150, progress: 0.55,
    estimatedTime: 8, remainingTime: 3.6, riskProbability: 0.12,
    events: [], createdAt: hour(5),
  },
  {
    id: 'mail2', senderId: 'p2', receiverId: 'p4', messengerId: 'm3', routeId: 'r2',
    status: 'event', currentX: 280, currentY: 160, progress: 0.3,
    estimatedTime: 6, remainingTime: 4.2, riskProbability: 0.35,
    events: [{
      id: 'evt1', mailId: 'mail2', type: 'storm', description: '魔法风暴席卷水晶桥区域，信使被困！',
      impact: 0.4,
    }],
    createdAt: hour(4),
  },
  {
    id: 'mail3', senderId: 'p3', receiverId: 'p1', messengerId: 'm5', routeId: 'r3',
    status: 'in_transit', currentX: 200, currentY: 300, progress: 0.2,
    estimatedTime: 10, remainingTime: 8, riskProbability: 0.22,
    events: [], createdAt: hour(3),
  },
  {
    id: 'mail4', senderId: 'p5', receiverId: 'p2', messengerId: 'm8', routeId: 'r1',
    status: 'in_transit', currentX: 150, currentY: 180, progress: 0.15,
    estimatedTime: 8, remainingTime: 6.8, riskProbability: 0.18,
    events: [], createdAt: hour(2),
  },
  {
    id: 'mail5', senderId: 'p1', receiverId: 'p5', messengerId: 'm2', routeId: 'r4',
    status: 'delivered', currentX: 400, currentY: 60, progress: 1,
    estimatedTime: 3, remainingTime: 0, riskProbability: 0,
    events: [],
    score: { timeliness: 95, completeness: 100, totalPoints: 380, stampsEarned: [stamps[1]], reputationChange: 15 },
    createdAt: hour(8),
  },
  {
    id: 'mail6', senderId: 'p4', receiverId: 'p3', messengerId: 'm7', routeId: 'r5',
    status: 'event', currentX: 60, currentY: 300, progress: 0.45,
    estimatedTime: 7, remainingTime: 3.85, riskProbability: 0.5,
    events: [{
      id: 'evt2', mailId: 'mail6', type: 'bandit', description: '暗影之心出现劫匪，信件被拦截！',
      impact: 0.6,
    }],
    createdAt: hour(6),
  },
  {
    id: 'mail7', senderId: 'p2', receiverId: 'p1', messengerId: 'm4', routeId: 'r1',
    status: 'in_transit', currentX: 200, currentY: 150, progress: 0.4,
    estimatedTime: 8, remainingTime: 4.8, riskProbability: 0.14,
    events: [], createdAt: hour(3),
  },
  {
    id: 'mail8', senderId: 'p3', receiverId: 'p4', messengerId: 'm6', routeId: 'r2',
    status: 'delivered', currentX: 240, currentY: 280, progress: 1,
    estimatedTime: 6, remainingTime: 0, riskProbability: 0,
    events: [],
    score: { timeliness: 88, completeness: 95, totalPoints: 350, stampsEarned: [stamps[0]], reputationChange: 12 },
    createdAt: hour(12),
  },
  {
    id: 'mail9', senderId: 'p5', receiverId: 'p3', messengerId: 'm1', routeId: 'r3',
    status: 'delivered', currentX: 100, currentY: 200, progress: 1,
    estimatedTime: 10, remainingTime: 0, riskProbability: 0,
    events: [],
    score: { timeliness: 72, completeness: 90, totalPoints: 290, stampsEarned: [stamps[2]], reputationChange: 8 },
    createdAt: hour(24),
  },
  {
    id: 'mail10', senderId: 'p1', receiverId: 'p2', messengerId: 'm5', routeId: 'r4',
    status: 'failed', currentX: 350, currentY: 80, progress: 0.5,
    estimatedTime: 3, remainingTime: 1.5, riskProbability: 0.8,
    events: [
      { id: 'evt3', mailId: 'mail10', type: 'magic_surge', description: '传送塔灵能过载，信使迷失于空间裂隙！', impact: 0.9 },
      { id: 'evt4', mailId: 'mail10', type: 'lost', description: '信使在空间裂隙中彻底失联。', impact: 1.0, resolvedAt: hour(1), resolution: 'scroll' },
    ],
    createdAt: hour(10),
  } as Mail,
  {
    id: 'mail11', senderId: 'p4', receiverId: 'p5', messengerId: 'm7', routeId: 'r5',
    status: 'in_transit', currentX: 80, currentY: 250, progress: 0.25,
    estimatedTime: 7, remainingTime: 5.25, riskProbability: 0.28,
    events: [], createdAt: hour(1),
  },
  {
    id: 'mail12', senderId: 'p3', receiverId: 'p5', messengerId: 'm6', routeId: 'r1',
    status: 'in_transit', currentX: 150, currentY: 180, progress: 0.35,
    estimatedTime: 8, remainingTime: 5.2, riskProbability: 0.16,
    events: [], createdAt: hour(2),
  },
]

export const tradeListings: TradeListing[] = [
  {
    id: 'tl1', itemType: 'scroll', itemId: 'eq8', itemName: '破空卷轴',
    sellerId: 'p1', price: 1200, suggestedMin: 900, suggestedMax: 1500, avgPrice7d: 1100, createdAt: hour(2),
  },
  {
    id: 'tl2', itemType: 'messenger', itemId: 'm7', itemName: '夜行者',
    sellerId: 'p4', price: 800, suggestedMin: 600, suggestedMax: 1000, avgPrice7d: 750, createdAt: hour(5),
  },
  {
    id: 'tl3', itemType: 'scroll', itemId: 'eq4', itemName: '传送卷轴',
    sellerId: 'p2', price: 600, suggestedMin: 500, suggestedMax: 800, avgPrice7d: 650, createdAt: hour(1),
  },
  {
    id: 'tl4', itemType: 'messenger', itemId: 'm6', itemName: '风语',
    sellerId: 'p3', price: 450, suggestedMin: 300, suggestedMax: 600, avgPrice7d: 420, createdAt: hour(8),
  },
]

export const tradeHistory: TradeHistory[] = [
  { id: 'th1', itemType: 'scroll', itemName: '传送卷轴', price: 580, buyerId: 'p1', sellerId: 'p5', tradedAt: hour(24) },
  { id: 'th2', itemType: 'messenger', itemName: '雷翎', price: 900, buyerId: 'p2', sellerId: 'p4', tradedAt: hour(48) },
  { id: 'th3', itemType: 'scroll', itemName: '破空卷轴', price: 1150, buyerId: 'p3', sellerId: 'p5', tradedAt: hour(36) },
  { id: 'th4', itemType: 'scroll', itemName: '传送卷轴', price: 620, buyerId: 'p4', sellerId: 'p1', tradedAt: hour(72) },
  { id: 'th5', itemType: 'messenger', itemName: '夜行者', price: 700, buyerId: 'p5', sellerId: 'p2', tradedAt: hour(60) },
  { id: 'th6', itemType: 'scroll', itemName: '破空卷轴', price: 1050, buyerId: 'p1', sellerId: 'p3', tradedAt: hour(96) },
  { id: 'th7', itemType: 'messenger', itemName: '风语', price: 400, buyerId: 'p4', sellerId: 'p1', tradedAt: hour(120) },
]

export const guild: Guild = {
  id: 'g1', name: '星辰邮政联盟', level: 4,
  members: [
    { playerId: 'p1', contribution: 3200, online: true },
    { playerId: 'p2', contribution: 2100, online: true },
    { playerId: 'p3', contribution: 4500, online: false },
  ],
  jointPostOffices: [
    {
      id: 'jpo1', level: 2, speedBonus: 0.1, deliveryBonus: 0.08,
      upgradeReq: [
        { material: '星辰碎片', required: 50, current: 35 },
        { material: '龙鳞', required: 20, current: 12 },
      ],
    },
  ],
  teleportTowers: [
    {
      id: 'tt1', level: 3, rangeBonus: 0.2,
      upgradeReq: [
        { material: '魔力水晶', required: 80, current: 55 },
        { material: '凤凰羽', required: 10, current: 3 },
      ],
    },
  ],
}

export const activityLog: ActivityLog[] = [
  { id: uuidv4(), type: 'delivery', description: '影翼成功送达龙息镇→星光城邮件', timestamp: hour(1) },
  { id: uuidv4(), type: 'event', description: '水晶桥区域遭遇魔法风暴', timestamp: hour(2) },
  { id: uuidv4(), type: 'trade', description: '云行者·凌风上架了破空卷轴', timestamp: hour(2) },
  { id: uuidv4(), type: 'delivery', description: '风语完成星光城→霜月塔投递', timestamp: hour(3) },
  { id: uuidv4(), type: 'event', description: '暗影之心出现劫匪袭击信使', timestamp: hour(4) },
  { id: uuidv4(), type: 'guild', description: '龙脉·霜心向联盟贡献了30星辰碎片', timestamp: hour(5) },
  { id: uuidv4(), type: 'recruit', description: '星辉·月影招募了新信使雷翎', timestamp: hour(6) },
]

export const playerStamps: Record<string, Stamp[]> = {
  p1: [stamps[0], stamps[1], stamps[4]],
  p2: [stamps[0], stamps[5]],
  p3: [stamps[0], stamps[1], stamps[2], stamps[4], stamps[5]],
  p4: [stamps[0]],
  p5: [stamps[0], stamps[3]],
}

export function findPlayer(id: string): Player | undefined {
  return players.find(p => p.id === id)
}

export function findPostOffice(id: string): PostOffice | undefined {
  return postOffices.find(po => po.id === id)
}

export function findMessenger(id: string): Messenger | undefined {
  return messengers.find(m => m.id === id)
}

export function findRoute(id: string): Route | undefined {
  return routes.find(r => r.id === id)
}

export function findMail(id: string): Mail | undefined {
  return mails.find(m => m.id === id)
}

export function findTradeListing(id: string): TradeListing | undefined {
  return tradeListings.find(tl => tl.id === id)
}

export function addPlayer(data: Omit<Player, 'id'>): Player {
  const player: Player = { id: uuidv4(), ...data }
  players.push(player)
  return player
}

export function addPostOffice(data: Omit<PostOffice, 'id'>): PostOffice {
  const po: PostOffice = { id: uuidv4(), ...data }
  postOffices.push(po)
  return po
}

export function addMessenger(data: Omit<Messenger, 'id'>): Messenger {
  const m: Messenger = { id: uuidv4(), ...data }
  messengers.push(m)
  return m
}

export function addRoute(data: Omit<Route, 'id'>): Route {
  const r: Route = { id: uuidv4(), ...data }
  routes.push(r)
  return r
}

export function addMail(data: Omit<Mail, 'id'>): Mail {
  const mail: Mail = { id: uuidv4(), ...data }
  mails.push(mail)
  return mail
}

export function addTradeListing(data: Omit<TradeListing, 'id'>): TradeListing {
  const tl: TradeListing = { id: uuidv4(), ...data }
  tradeListings.push(tl)
  return tl
}

export function addTradeHistory(data: Omit<TradeHistory, 'id'>): TradeHistory {
  const th: TradeHistory = { id: uuidv4(), ...data }
  tradeHistory.push(th)
  return th
}

export function addActivity(type: string, description: string): ActivityLog {
  const entry: ActivityLog = { id: uuidv4(), type, description, timestamp: new Date().toISOString() }
  activityLog.unshift(entry)
  if (activityLog.length > 50) activityLog.pop()
  return entry
}

export function computeAvgPrice7d(itemName: string): { avg: number; min: number; max: number } {
  const cutoff = Date.now() - 7 * 24 * 3600000
  const recent = tradeHistory.filter(
    th => th.itemName === itemName && new Date(th.tradedAt).getTime() >= cutoff
  )
  if (recent.length === 0) return { avg: 0, min: 0, max: 0 }
  const prices = recent.map(r => r.price)
  const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length)
  return { avg, min: Math.round(avg * 0.75), max: Math.round(avg * 1.35) }
}
