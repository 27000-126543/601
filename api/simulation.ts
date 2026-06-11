import { v4 as uuidv4 } from 'uuid'
import {
  type Mail,
  type MailEvent,
  type DeliveryScore,
  type Stamp,
  mails,
  messengers,
  players,
  postOffices,
  routes,
  stamps,
  activityLog,
  findMail,
  findMessenger,
  findRoute,
  findPlayer,
  addActivity,
} from './store.js'

const EVENT_TYPES: MailEvent['type'][] = ['storm', 'bandit', 'magic_surge', 'lost']
const EVENT_DESCRIPTIONS: Record<MailEvent['type'], string[]> = {
  storm: [
    '雷云密布，魔法风暴席卷而来，信使被迫停下脚步！',
    '暴风骤雨遮蔽了前路，信件面临受损风险！',
    '元素风暴扰乱了传送路线，信使被困！',
  ],
  bandit: [
    '暗影劫匪出没！信使被拦截，信件岌岌可危！',
    '山贼设下埋伏，抢走了部分补给！',
    '盗贼团围攻信使，投递严重受阻！',
  ],
  magic_surge: [
    '魔力涌动！空间裂隙出现，信使可能迷失方向！',
    '传送节点灵能过载，信使被卷入魔法漩涡！',
    '远古法阵意外激活，干扰了信使的行进路线！',
  ],
  lost: [
    '浓雾弥漫，信使在大雾中迷失了方向！',
    '岔路标记被破坏，信使走错了路线！',
    '传送塔失灵，信使在空间中漂浮！',
  ],
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function computeEventChance(mail: Mail): number {
  const route = findRoute(mail.routeId)
  if (!route) return 0.1
  const messenger = findMessenger(mail.messengerId)
  if (!messenger) return route.baseRisk

  let baseRisk = route.baseRisk
  const resistBonus = messenger.magicResist / 200
  const luckBonus = messenger.luck / 300
  const equipResist = messenger.equipment.reduce((s, e) => s + e.resistBonus, 0) / 200
  return Math.max(0.01, baseRisk * (1 - resistBonus - luckBonus - equipResist))
}

function generateEvent(mail: Mail): MailEvent | null {
  const chance = computeEventChance(mail)
  if (Math.random() > chance) return null

  const type = randomChoice(EVENT_TYPES)
  const description = randomChoice(EVENT_DESCRIPTIONS[type])
  const impactMap: Record<MailEvent['type'], number> = {
    storm: 0.3 + Math.random() * 0.3,
    bandit: 0.4 + Math.random() * 0.4,
    magic_surge: 0.5 + Math.random() * 0.3,
    lost: 0.2 + Math.random() * 0.3,
  }

  return {
    id: uuidv4(),
    mailId: mail.id,
    type,
    description,
    impact: Math.round(impactMap[type] * 100) / 100,
  }
}

function computeDeliveryScore(mail: Mail): DeliveryScore {
  const timeliness = Math.max(0, Math.round(100 - (mail.remainingTime / mail.estimatedTime) * 50))
  const hasUnresolved = mail.events.some(e => !e.resolvedAt)
  const completeness = hasUnresolved ? Math.round(60 + Math.random() * 20) : 100
  const totalPoints = Math.round(timeliness * 2 + completeness * 1.5)

  const earnedStamps: Stamp[] = []
  if (totalPoints >= 350) earnedStamps.push(randomChoice(stamps.filter(s => s.rarity === 'epic' || s.rarity === 'legendary')))
  else if (totalPoints >= 250) earnedStamps.push(randomChoice(stamps.filter(s => s.rarity === 'rare')))
  if (earnedStamps.length === 0) earnedStamps.push(stamps[0])

  const reputationChange = Math.round(totalPoints / 20)

  return { timeliness, completeness, totalPoints, stampsEarned: earnedStamps, reputationChange }
}

export interface SimulationResult {
  processedMails: number
  eventsTriggered: MailEvent[]
  deliveriesCompleted: string[]
  deliveriesFailed: string[]
}

export function simulateTick(): SimulationResult {
  const result: SimulationResult = {
    processedMails: 0,
    eventsTriggered: [],
    deliveriesCompleted: [],
    deliveriesFailed: [],
  }

  const activeMails = mails.filter(m => m.status === 'in_transit' || m.status === 'event')

  for (const mail of activeMails) {
    result.processedMails++
    const route = findRoute(mail.routeId)
    const messenger = findMessenger(mail.messengerId)
    if (!route || !messenger) continue

    const tickProgress = 1 / (mail.estimatedTime * 6)
    let effectiveSpeed = 1 + (messenger.speed / 100)
    const po = postOffices.find(p => p.id === route.postOfficeId)
    if (po) effectiveSpeed += po.speedBonus

    const equipSpeed = messenger.equipment.reduce((s, e) => s + e.speedBonus, 0)
    effectiveSpeed += equipSpeed / 100

    mail.progress = Math.min(1, mail.progress + tickProgress * effectiveSpeed)
    mail.remainingTime = Math.max(0, mail.estimatedTime * (1 - mail.progress))

    if (mail.progress >= 1) {
      const hasUnresolvedEvent = mail.events.some(e => !e.resolvedAt)
      if (hasUnresolvedEvent) {
        const failChance = mail.events.filter(e => !e.resolvedAt).reduce((s, e) => s + e.impact, 0) / mail.events.length
        if (Math.random() < failChance) {
          mail.status = 'failed'
          mail.remainingTime = 0
          result.deliveriesFailed.push(mail.id)
          addActivity('fail', `邮件${mail.id}投递失败`)
          const m = findMessenger(mail.messengerId)
          if (m) m.status = 'idle'
          continue
        }
      }

      mail.status = 'delivered'
      mail.remainingTime = 0
      mail.progress = 1
      const score = computeDeliveryScore(mail)
      mail.score = score

      const player = findPlayer(mail.senderId)
      if (player) {
        player.points += score.totalPoints
        player.reputation += score.reputationChange
      }
      const receiver = findPlayer(mail.receiverId)
      if (receiver) {
        receiver.points += Math.round(score.totalPoints * 0.3)
      }

      const m = findMessenger(mail.messengerId)
      if (m) m.status = 'idle'

      result.deliveriesCompleted.push(mail.id)
      addActivity('delivery', `${m?.name ?? '信使'}成功送达邮件，获得${score.totalPoints}积分`)
      continue
    }

    if (mail.status === 'in_transit') {
      const event = generateEvent(mail)
      if (event) {
        mail.status = 'event'
        mail.events.push(event)
        mail.riskProbability = Math.min(1, mail.riskProbability + event.impact)
        result.eventsTriggered.push(event)
        addActivity('event', event.description)
      }
    }

    if (route.nodes.length >= 2) {
      const startIdx = Math.floor(mail.progress * (route.nodes.length - 1))
      const startNode = route.nodes[Math.min(startIdx, route.nodes.length - 1)]
      const endIdx = Math.min(startIdx + 1, route.nodes.length - 1)
      const endNode = route.nodes[endIdx]
      const segProgress = (mail.progress * (route.nodes.length - 1)) - startIdx
      mail.currentX = startNode.x + (endNode.x - startNode.x) * segProgress
      mail.currentY = startNode.y + (endNode.y - startNode.y) * segProgress
    }
  }

  return result
}
