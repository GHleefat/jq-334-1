import type { Hold, RouteConfig, Difficulty, HoldType } from '../types/game'

const HOLD_COLORS: Record<HoldType, string> = {
  hand: '#E53935',
  foot: '#1E88E5',
  both: '#43A047',
  rest: '#FDD835',
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}

function distance2D(p1: [number, number], p2: [number, number]): number {
  const dx = p1[0] - p2[0]
  const dy = p1[1] - p2[1]
  return Math.sqrt(dx * dx + dy * dy)
}

export function generateRoute(difficulty: Difficulty): RouteConfig {
  const configs: Record<Difficulty, { holdCount: number; wallHeight: number; wallWidth: number; restCount: number; minGap: number; maxGap: number }> = {
    easy: { holdCount: 22, wallHeight: 18, wallWidth: 10, restCount: 4, minGap: 1.2, maxGap: 2.0 },
    medium: { holdCount: 32, wallHeight: 22, wallWidth: 10, restCount: 2, minGap: 1.5, maxGap: 2.5 },
    hard: { holdCount: 42, wallHeight: 26, wallWidth: 10, restCount: 1, minGap: 1.8, maxGap: 3.0 },
  }

  const config = configs[difficulty]
  const holds: Hold[] = []
  const layers = Math.ceil(config.holdCount / 3)
  const layerHeight = config.wallHeight / (layers + 1)

  for (let layer = 0; layer < layers; layer++) {
    const y = layerHeight * (layer + 1)
    const holdsInLayer = layer === 0 || layer === layers - 1 ? 2 : Math.floor(Math.random() * 2) + 2

    for (let i = 0; i < holdsInLayer && holds.length < config.holdCount - 2; i++) {
      const x = (config.wallWidth / (holdsInLayer + 1)) * (i + 1) + (Math.random() - 0.5) * 1.5
      const clampedX = Math.max(1, Math.min(config.wallWidth - 1, x))

      let type: HoldType
      const rand = Math.random()
      if (rand < 0.35) type = 'hand'
      else if (rand < 0.6) type = 'foot'
      else type = 'both'

      holds.push({
        id: generateId(),
        type,
        position: [clampedX - config.wallWidth / 2, y, 0],
        color: HOLD_COLORS[type],
        radius: 0.25 + Math.random() * 0.15,
      })
    }
  }

  const startY = 1.5
  const startHoldsData: { type: HoldType; x: number; id?: string }[] = [
    { type: 'both', x: -1.5 },
    { type: 'both', x: 1.5 },
    { type: 'foot', x: -1.2 },
    { type: 'foot', x: 1.2 },
  ]

  const startHoldIds: string[] = []
  startHoldsData.forEach((h) => {
    const id = generateId()
    startHoldIds.push(id)
    holds.unshift({
      id,
      type: h.type,
      position: [h.x, startY, 0],
      color: HOLD_COLORS[h.type],
      radius: 0.3,
    })
  })

  const topId = generateId()
  holds.push({
    id: topId,
    type: 'both',
    position: [0, config.wallHeight - 1, 0],
    color: '#FFD700',
    radius: 0.4,
  })

  const restPositions = [0.3, 0.5, 0.7]
  for (let i = 0; i < config.restCount; i++) {
    const restY = config.wallHeight * restPositions[i % restPositions.length]
    const restX = (Math.random() - 0.5) * (config.wallWidth - 2)
    const restId = generateId()
    holds.push({
      id: restId,
      type: 'rest',
      position: [restX, restY, 0],
      color: HOLD_COLORS.rest,
      radius: 0.35,
    })
  }

  for (let i = 0; i < holds.length; i++) {
    for (let j = i + 1; j < holds.length; j++) {
      const dist = distance2D(
        [holds[i].position[0], holds[i].position[1]],
        [holds[j].position[0], holds[j].position[1]]
      )
      if (dist < 0.8) {
        holds[j].position[0] += (Math.random() > 0.5 ? 1 : -1) * 0.6
      }
    }
  }

  return {
    difficulty,
    holds,
    startHolds: {
      leftHand: startHoldIds[0],
      rightHand: startHoldIds[1],
      leftFoot: startHoldIds[2],
      rightFoot: startHoldIds[3],
    },
    topHoldId: topId,
    wallHeight: config.wallHeight,
    wallWidth: config.wallWidth,
  }
}

export function getHoldById(route: RouteConfig, id: string): Hold | undefined {
  return route.holds.find((h) => h.id === id)
}

export function isHoldReachable(
  route: RouteConfig,
  fromHoldId: string,
  toHoldId: string,
  limbType: 'hand' | 'foot'
): boolean {
  const from = getHoldById(route, fromHoldId)
  const to = getHoldById(route, toHoldId)

  if (!from || !to) return false

  const maxReach = limbType === 'hand' ? 2.8 : 2.2
  const dist = distance2D(
    [from.position[0], from.position[1]],
    [to.position[0], to.position[1]]
  )

  if (dist > maxReach) return false
  if (to.position[1] < from.position[1] - 0.3) return false

  if (limbType === 'hand' && to.type === 'foot') return false
  if (limbType === 'foot' && to.type === 'hand') return false

  return true
}

export function calculateStaminaCost(
  route: RouteConfig,
  fromHoldId: string,
  toHoldId: string,
  limbType: 'hand' | 'foot'
): number {
  const from = getHoldById(route, fromHoldId)
  const to = getHoldById(route, toHoldId)

  if (!from || !to) return 0

  const dist = distance2D(
    [from.position[0], from.position[1]],
    [to.position[0], to.position[1]]
  )

  const baseCost = limbType === 'hand' ? 8 : 4
  const distanceCost = dist * 3

  return baseCost + distanceCost
}
