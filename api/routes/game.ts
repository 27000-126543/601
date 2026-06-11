import { Router, type Request, type Response } from 'express'
import { v4 as uuidv4 } from 'uuid'
import {
  players,
  postOffices,
  messengers,
  routes,
  mails,
  tradeListings,
  tradeHistory,
  guild,
  stamps,
  activityLog,
  playerStamps,
  findPlayer,
  findPostOffice,
  findMessenger,
  findRoute,
  findMail,
  findTradeListing,
  addPostOffice,
  addMessenger,
  addRoute,
  addMail,
  addTradeListing,
  addTradeHistory,
  addActivity,
  computeAvgPrice7d,
  type Player,
  type PostOffice,
  type Messenger,
  type Route,
  type Mail,
  type WeeklyReport,
  type LeaderboardEntry,
  type TradeListing,
  type Equipment,
} from '../store.js'
import { simulateTick } from '../simulation.js'

const router = Router()

router.get('/dashboard', (_req: Request, res: Response): void => {
  const totalMails = mails.length
  const delivered = mails.filter(m => m.status === 'delivered').length
  const deliveryRate = totalMails > 0 ? Math.round((delivered / totalMails) * 100) : 0
  const activeMessengers = messengers.filter(m => m.status !== 'idle').length
  const today = new Date().toISOString().slice(0, 10)
  const pointsToday = mails
    .filter(m => m.status === 'delivered' && m.score && m.createdAt.slice(0, 10) === today)
    .reduce((s, m) => s + (m.score?.totalPoints ?? 0), 0)

  res.json({
    totalMails,
    deliveryRate,
    activeMessengers,
    pointsToday,
    recentActivity: activityLog.slice(0, 10),
  })
})

router.get('/post-offices', (_req: Request, res: Response): void => {
  res.json(postOffices)
})

router.post('/post-offices', (req: Request, res: Response): void => {
  const { name, ownerId, guildId } = req.body
  if (!name || !ownerId) {
    res.status(400).json({ error: 'name 和 ownerId 为必填项' })
    return
  }
  const owner = findPlayer(ownerId)
  if (!owner) {
    res.status(404).json({ error: '玩家不存在' })
    return
  }
  const po = addPostOffice({
    name,
    level: 1,
    capacity: 8,
    speedBonus: 0.05,
    deliveryBonus: 0.03,
    ownerId,
    guildId,
  })
  addActivity('post_office', `${owner.name}创建了新驿站「${name}」`)
  res.status(201).json(po)
})

router.put('/post-offices/:id/upgrade', (req: Request, res: Response): void => {
  const po = findPostOffice(req.params.id)
  if (!po) {
    res.status(404).json({ error: '驿站不存在' })
    return
  }
  po.level += 1
  po.capacity += 5
  po.speedBonus = Math.round((po.speedBonus + 0.05) * 100) / 100
  po.deliveryBonus = Math.round((po.deliveryBonus + 0.03) * 100) / 100
  addActivity('upgrade', `驿站「${po.name}」升级至${po.level}级`)
  res.json(po)
})

router.get('/messengers', (req: Request, res: Response): void => {
  const status = req.query.status as Messenger['status'] | undefined
  if (status) {
    res.json(messengers.filter(m => m.status === status))
  } else {
    res.json(messengers)
  }
})

const MESSENGER_TEMPLATES: Omit<Messenger, 'id' | 'ownerId' | 'equipment'>[] = [
  { name: '寒鸦', rarity: 'common', speed: 18 + Math.floor(Math.random() * 8), endurance: 20 + Math.floor(Math.random() * 8), magicResist: 14 + Math.floor(Math.random() * 6), luck: 16 + Math.floor(Math.random() * 6), status: 'idle' },
  { name: '琥珀', rarity: 'common', speed: 20 + Math.floor(Math.random() * 6), endurance: 18 + Math.floor(Math.random() * 8), magicResist: 16 + Math.floor(Math.random() * 6), luck: 14 + Math.floor(Math.random() * 6), status: 'idle' },
  { name: '碧羽', rarity: 'rare', speed: 28 + Math.floor(Math.random() * 8), endurance: 25 + Math.floor(Math.random() * 8), magicResist: 20 + Math.floor(Math.random() * 6), luck: 22 + Math.floor(Math.random() * 6), status: 'idle' },
  { name: '银翼', rarity: 'rare', speed: 30 + Math.floor(Math.random() * 6), endurance: 28 + Math.floor(Math.random() * 6), magicResist: 22 + Math.floor(Math.random() * 6), luck: 20 + Math.floor(Math.random() * 8), status: 'idle' },
  { name: '炎隼', rarity: 'epic', speed: 36 + Math.floor(Math.random() * 8), endurance: 32 + Math.floor(Math.random() * 6), magicResist: 28 + Math.floor(Math.random() * 6), luck: 24 + Math.floor(Math.random() * 8), status: 'idle' },
  { name: '冰棱', rarity: 'epic', speed: 34 + Math.floor(Math.random() * 10), endurance: 35 + Math.floor(Math.random() * 6), magicResist: 30 + Math.floor(Math.random() * 8), luck: 22 + Math.floor(Math.random() * 6), status: 'idle' },
  { name: '天狼', rarity: 'legendary', speed: 42 + Math.floor(Math.random() * 8), endurance: 38 + Math.floor(Math.random() * 6), magicResist: 36 + Math.floor(Math.random() * 8), luck: 32 + Math.floor(Math.random() * 6), status: 'idle' },
  { name: '凤翎', rarity: 'legendary', speed: 44 + Math.floor(Math.random() * 6), endurance: 40 + Math.floor(Math.random() * 6), magicResist: 38 + Math.floor(Math.random() * 6), luck: 35 + Math.floor(Math.random() * 6), status: 'idle' },
]

router.post('/messengers/recruit', (req: Request, res: Response): void => {
  const { ownerId } = req.body
  if (!ownerId) {
    res.status(400).json({ error: 'ownerId 为必填项' })
    return
  }
  const owner = findPlayer(ownerId)
  if (!owner) {
    res.status(404).json({ error: '玩家不存在' })
    return
  }

  const roll = Math.random()
  let pool: Omit<Messenger, 'id' | 'ownerId' | 'equipment'>[]
  if (roll < 0.03) pool = MESSENGER_TEMPLATES.filter(t => t.rarity === 'legendary')
  else if (roll < 0.12) pool = MESSENGER_TEMPLATES.filter(t => t.rarity === 'epic')
  else if (roll < 0.35) pool = MESSENGER_TEMPLATES.filter(t => t.rarity === 'rare')
  else pool = MESSENGER_TEMPLATES.filter(t => t.rarity === 'common')

  const template = pool[Math.floor(Math.random() * pool.length)]
  const recruited = addMessenger({
    ...template,
    ownerId,
    equipment: [],
  })

  addActivity('recruit', `${owner.name}招募了${recruited.rarity === 'legendary' ? '传说' : recruited.rarity === 'epic' ? '史诗' : recruited.rarity === 'rare' ? '稀有' : '普通'}信使「${recruited.name}」`)
  res.status(201).json(recruited)
})

router.put('/messengers/:id/equip', (req: Request, res: Response): void => {
  const messenger = findMessenger(req.params.id)
  if (!messenger) {
    res.status(404).json({ error: '信使不存在' })
    return
  }
  const { equipment } = req.body as { equipment: Equipment }
  if (!equipment || !equipment.id || !equipment.type) {
    res.status(400).json({ error: '装备信息不完整' })
    return
  }
  const slotIdx = messenger.equipment.findIndex(e => e.type === equipment.type)
  if (slotIdx >= 0) {
    messenger.equipment[slotIdx] = equipment
  } else {
    messenger.equipment.push(equipment)
  }
  res.json(messenger)
})

router.get('/routes', (_req: Request, res: Response): void => {
  res.json(routes)
})

router.post('/routes', (req: Request, res: Response): void => {
  const { name, nodes, postOfficeId } = req.body
  if (!name || !nodes || !postOfficeId) {
    res.status(400).json({ error: 'name, nodes, postOfficeId 为必填项' })
    return
  }
  const po = findPostOffice(postOfficeId)
  if (!po) {
    res.status(404).json({ error: '驿站不存在' })
    return
  }

  let totalDistance = 0
  for (let i = 1; i < nodes.length; i++) {
    const dx = nodes[i].x - nodes[i - 1].x
    const dy = nodes[i].y - nodes[i - 1].y
    totalDistance += Math.sqrt(dx * dx + dy * dy)
  }
  totalDistance = Math.round(totalDistance)

  const baseTime = Math.round((totalDistance / 15) * 10) / 10
  const hasTeleport = nodes.some((n: { type: string }) => n.type === 'teleport_tower')
  const baseRisk = Math.round((0.1 + totalDistance / 500 - (hasTeleport ? 0.05 : 0)) * 100) / 100

  const route = addRoute({
    name,
    nodes: nodes.map((n: { name: string; x: number; y: number; type: Route['nodes'][0]['type'] }) => ({ id: uuidv4(), ...n })),
    totalDistance,
    baseTime,
    baseRisk: Math.max(0.01, baseRisk),
    postOfficeId,
  })
  addActivity('route', `新路线「${name}」开通，全长${totalDistance}里`)
  res.status(201).json(route)
})

router.get('/mails', (req: Request, res: Response): void => {
  const status = req.query.status as Mail['status'] | undefined
  if (status) {
    res.json(mails.filter(m => m.status === status))
  } else {
    res.json(mails)
  }
})

router.post('/mails/send', (req: Request, res: Response): void => {
  const { senderId, receiverId, messengerId, routeId } = req.body
  if (!senderId || !receiverId || !messengerId || !routeId) {
    res.status(400).json({ error: 'senderId, receiverId, messengerId, routeId 为必填项' })
    return
  }

  const sender = findPlayer(senderId)
  const receiver = findPlayer(receiverId)
  const messenger = findMessenger(messengerId)
  const route = findRoute(routeId)

  if (!sender) { res.status(404).json({ error: '寄件人不存在' }); return }
  if (!receiver) { res.status(404).json({ error: '收件人不存在' }); return }
  if (!messenger) { res.status(404).json({ error: '信使不存在' }); return }
  if (!route) { res.status(404).json({ error: '路线不存在' }); return }

  if (messenger.status !== 'idle') {
    res.status(409).json({ error: '信使正忙，无法接单' })
    return
  }

  let estimatedTime = route.baseTime
  const speedMultiplier = 1 + (messenger.speed / 100)
  estimatedTime = Math.round((estimatedTime / speedMultiplier) * 10) / 10

  const po = postOffices.find(p => p.id === route.postOfficeId)
  if (po) {
    estimatedTime = Math.round((estimatedTime * (1 - po.speedBonus)) * 10) / 10
  }

  const equipSpeed = messenger.equipment.reduce((s, e) => s + e.speedBonus, 0)
  estimatedTime = Math.round((estimatedTime / (1 + equipSpeed / 100)) * 10) / 10

  let riskProbability = route.baseRisk
  const resistFactor = messenger.magicResist / 200
  const luckFactor = messenger.luck / 300
  const equipResist = messenger.equipment.reduce((s, e) => s + e.resistBonus, 0) / 200
  riskProbability = Math.max(0.01, Math.round((riskProbability * (1 - resistFactor - luckFactor - equipResist)) * 100) / 100)

  if (po) {
    riskProbability = Math.max(0.01, Math.round((riskProbability * (1 - po.deliveryBonus)) * 100) / 100)
  }

  const startNode = route.nodes[0]
  const mail = addMail({
    senderId,
    receiverId,
    messengerId,
    routeId,
    status: 'in_transit',
    currentX: startNode.x,
    currentY: startNode.y,
    progress: 0,
    estimatedTime,
    remainingTime: estimatedTime,
    riskProbability,
    events: [],
    createdAt: new Date().toISOString(),
  })

  messenger.status = 'delivering'
  addActivity('send', `${sender.name}通过${messenger.name}寄出邮件，路线：${route.name}`)

  res.status(201).json(mail)
})

router.put('/mails/:id/rescue', (req: Request, res: Response): void => {
  const mail = findMail(req.params.id)
  if (!mail) {
    res.status(404).json({ error: '邮件不存在' })
    return
  }
  if (mail.status !== 'event') {
    res.status(400).json({ error: '该邮件当前无需救援' })
    return
  }

  const { messengerId } = req.body
  const rescuer = messengerId ? findMessenger(messengerId) : null
  if (messengerId && !rescuer) {
    res.status(404).json({ error: '救援信使不存在' })
    return
  }
  if (rescuer && rescuer.status !== 'idle') {
    res.status(409).json({ error: '救援信使正忙' })
    return
  }

  const originalMessenger = findMessenger(mail.messengerId)
  if (rescuer) rescuer.status = 'rescuing'

  const successChance = rescuer
    ? 0.6 + (rescuer.luck / 200)
    : 0.3

  if (Math.random() < successChance) {
    for (const evt of mail.events) {
      if (!evt.resolvedAt) {
        evt.resolvedAt = new Date().toISOString()
        evt.resolution = 'rescue'
      }
    }
    mail.status = 'in_transit'
    mail.riskProbability = Math.max(0.01, mail.riskProbability * 0.5)
    if (rescuer) rescuer.status = 'idle'
    addActivity('rescue', `救援成功！邮件${mail.id}恢复投递`)
  } else {
    mail.riskProbability = Math.min(1, mail.riskProbability + 0.15)
    if (rescuer) rescuer.status = 'idle'
    addActivity('rescue', `救援失败，邮件${mail.id}仍处于危险中`)
  }

  res.json(mail)
})

router.put('/mails/:id/reroute', (req: Request, res: Response): void => {
  const mail = findMail(req.params.id)
  if (!mail) {
    res.status(404).json({ error: '邮件不存在' })
    return
  }
  if (mail.status !== 'event') {
    res.status(400).json({ error: '该邮件当前无需改道' })
    return
  }

  const { routeId } = req.body
  const newRoute = routeId ? findRoute(routeId) : null
  if (routeId && !newRoute) {
    res.status(404).json({ error: '目标路线不存在' })
    return
  }

  for (const evt of mail.events) {
    if (!evt.resolvedAt) {
      evt.resolvedAt = new Date().toISOString()
      evt.resolution = 'reroute'
    }
  }

  if (newRoute) {
    mail.routeId = newRoute.id
    mail.riskProbability = newRoute.baseRisk
    mail.estimatedTime = Math.round((mail.remainingTime * 1.2) * 10) / 10
    mail.remainingTime = mail.estimatedTime
    mail.progress = 0
    const startNode = newRoute.nodes[0]
    mail.currentX = startNode.x
    mail.currentY = startNode.y
  } else {
    mail.riskProbability = Math.max(0.01, mail.riskProbability * 0.7)
    mail.remainingTime = Math.round((mail.remainingTime * 1.3) * 10) / 10
    mail.estimatedTime = Math.round((mail.estimatedTime * 1.15) * 10) / 10
  }

  mail.status = 'in_transit'
  addActivity('reroute', `邮件${mail.id}已改道，新风险：${(mail.riskProbability * 100).toFixed(0)}%`)

  res.json(mail)
})

router.get('/trade/listings', (_req: Request, res: Response): void => {
  res.json(tradeListings)
})

router.post('/trade/list', (req: Request, res: Response): void => {
  const { itemType, itemId, itemName, sellerId, price } = req.body
  if (!itemType || !itemId || !itemName || !sellerId || price === undefined) {
    res.status(400).json({ error: 'itemType, itemId, itemName, sellerId, price 为必填项' })
    return
  }

  const seller = findPlayer(sellerId)
  if (!seller) {
    res.status(404).json({ error: '卖家不存在' })
    return
  }

  const { avg, min, max } = computeAvgPrice7d(itemName)
  const suggestedMin = min || Math.round(price * 0.75)
  const suggestedMax = max || Math.round(price * 1.35)

  const listing = addTradeListing({
    itemType,
    itemId,
    itemName,
    sellerId,
    price,
    suggestedMin,
    suggestedMax,
    avgPrice7d: avg || price,
    createdAt: new Date().toISOString(),
  })

  addActivity('trade', `${seller.name}上架了${itemName}，标价${price}金币`)
  res.status(201).json(listing)
})

router.post('/trade/buy/:id', (req: Request, res: Response): void => {
  const listing = findTradeListing(req.params.id)
  if (!listing) {
    res.status(404).json({ error: '商品不存在' })
    return
  }

  const { buyerId } = req.body
  if (!buyerId) {
    res.status(400).json({ error: 'buyerId 为必填项' })
    return
  }

  const buyer = findPlayer(buyerId)
  if (!buyer) {
    res.status(404).json({ error: '买家不存在' })
    return
  }

  if (buyerId === listing.sellerId) {
    res.status(400).json({ error: '不能购买自己的商品' })
    return
  }

  addTradeHistory({
    itemType: listing.itemType,
    itemName: listing.itemName,
    price: listing.price,
    buyerId,
    sellerId: listing.sellerId,
    tradedAt: new Date().toISOString(),
  })

  if (listing.itemType === 'messenger') {
    const messenger = findMessenger(listing.itemId)
    if (messenger) messenger.ownerId = buyerId
  }

  const idx = tradeListings.findIndex(tl => tl.id === listing.id)
  if (idx >= 0) tradeListings.splice(idx, 1)

  const seller = findPlayer(listing.sellerId)
  addActivity('trade', `${buyer.name}购买了${seller?.name ?? '卖家'}的${listing.itemName}，成交价${listing.price}金币`)

  res.json({ success: true, listing })
})

router.get('/trade/price-trends', (_req: Request, res: Response): void => {
  const itemTypes = [...new Set(tradeHistory.map(th => th.itemName))]
  const trends = itemTypes.map(itemName => {
    const entries = tradeHistory.filter(th => th.itemName === itemName)
    return entries.map(e => ({
      itemType: e.itemType,
      date: e.tradedAt.slice(0, 10),
      avgPrice: e.price,
      volume: 1,
    }))
  })
  res.json(trends.flat())
})

router.get('/guild', (_req: Request, res: Response): void => {
  res.json(guild)
})

router.post('/guild/contribute', (req: Request, res: Response): void => {
  const { playerId, material, amount } = req.body
  if (!playerId || !material || !amount) {
    res.status(400).json({ error: 'playerId, material, amount 为必填项' })
    return
  }

  const member = guild.members.find(m => m.playerId === playerId)
  if (!member) {
    res.status(404).json({ error: '不是公会成员' })
    return
  }

  member.contribution += amount

  for (const po of guild.jointPostOffices) {
    const req = po.upgradeReq.find(r => r.material === material)
    if (req) req.current = Math.min(req.required, req.current + amount)
  }
  for (const tt of guild.teleportTowers) {
    const req = tt.upgradeReq.find(r => r.material === material)
    if (req) req.current = Math.min(req.required, req.current + amount)
  }

  const player = findPlayer(playerId)
  addActivity('guild', `${player?.name ?? '成员'}向公会贡献了${amount}份${material}`)
  res.json(guild)
})

router.get('/guild/members', (_req: Request, res: Response): void => {
  const membersWithInfo = guild.members.map(gm => {
    const player = findPlayer(gm.playerId)
    return {
      ...gm,
      name: player?.name ?? '未知',
      reputation: player?.reputation ?? 0,
      points: player?.points ?? 0,
    }
  })
  res.json(membersWithInfo)
})

router.get('/leaderboard/:type', (req: Request, res: Response): void => {
  const type = req.params.type as 'mail-volume' | 'delivery-rate' | 'post-office-level'
  let entries: LeaderboardEntry[]

  switch (type) {
    case 'mail-volume': {
      const counts: Record<string, number> = {}
      for (const m of mails) {
        counts[m.senderId] = (counts[m.senderId] || 0) + 1
      }
      entries = players
        .map(p => ({ playerId: p.id, playerName: p.name, value: counts[p.id] || 0 }))
        .sort((a, b) => b.value - a.value)
        .map((e, i) => ({ rank: i + 1, ...e, trend: i < 2 ? 'up' as const : 'same' as const }))
      break
    }
    case 'delivery-rate': {
      entries = players
        .map(p => {
          const sent = mails.filter(m => m.senderId === p.id)
          const delivered = sent.filter(m => m.status === 'delivered').length
          const rate = sent.length > 0 ? Math.round((delivered / sent.length) * 100) : 0
          return { playerId: p.id, playerName: p.name, value: rate }
        })
        .sort((a, b) => b.value - a.value)
        .map((e, i) => ({ rank: i + 1, ...e, trend: i === 0 ? 'up' as const : i === players.length - 1 ? 'down' as const : 'same' as const }))
      break
    }
    case 'post-office-level': {
      entries = postOffices
        .map(po => {
          const owner = findPlayer(po.ownerId)
          return { playerId: po.ownerId, playerName: owner?.name ?? '未知', value: po.level }
        })
        .sort((a, b) => b.value - a.value)
        .map((e, i) => ({ rank: i + 1, ...e, trend: 'same' as const }))
      break
    }
    default:
      res.status(400).json({ error: '无效的排行榜类型，可选: mail-volume, delivery-rate, post-office-level' })
      return
  }

  res.json(entries)
})

router.get('/reports/weekly', (_req: Request, res: Response): void => {
  const now = new Date()
  const weekStart = new Date(now.getTime() - 7 * 24 * 3600000)
  const weekEnd = now

  const routeHeatmap = routes.map(r => ({
    routeId: r.id,
    routeName: r.name,
    frequency: mails.filter(m => m.routeId === r.id).length,
  }))

  const deliveryRateCurve: WeeklyReport['deliveryRateCurve'] = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 3600000).toISOString().slice(0, 10)
    const dayMails = mails.filter(m => m.createdAt.slice(0, 10) === date)
    const delivered = dayMails.filter(m => m.status === 'delivered').length
    deliveryRateCurve.push({
      date,
      rate: dayMails.length > 0 ? Math.round((delivered / dayMails.length) * 100) : 0,
    })
  }

  const itemNames = [...new Set(tradeHistory.map(th => th.itemName))]
  const priceTrends: WeeklyReport['priceTrends'] = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 3600000).toISOString().slice(0, 10)
    for (const name of itemNames) {
      const dayTrades = tradeHistory.filter(th => th.itemName === name && th.tradedAt.slice(0, 10) === date)
      if (dayTrades.length > 0) {
        const avgPrice = Math.round(dayTrades.reduce((s, t) => s + t.price, 0) / dayTrades.length)
        priceTrends.push({ itemType: name, date, avgPrice, volume: dayTrades.length })
      }
    }
  }

  const messengerStats: WeeklyReport['messengerStats'] = messengers.map(m => {
    const mMails = mails.filter(mail => mail.messengerId === m.id)
    const total = mMails.length
    const successes = mMails.filter(mail => mail.status === 'delivered').length
    return {
      messengerId: m.id,
      name: m.name,
      rarity: m.rarity,
      attributes: { speed: m.speed, endurance: m.endurance, magicResist: m.magicResist, luck: m.luck },
      deliveries: total,
      successRate: total > 0 ? Math.round((successes / total) * 100) : 0,
    }
  })

  const report: WeeklyReport = {
    weekStart: weekStart.toISOString(),
    weekEnd: weekEnd.toISOString(),
    routeHeatmap,
    deliveryRateCurve,
    priceTrends,
    messengerStats,
  }

  res.json(report)
})

router.post('/simulate', (_req: Request, res: Response): void => {
  const result = simulateTick()
  res.json(result)
})

export default router
