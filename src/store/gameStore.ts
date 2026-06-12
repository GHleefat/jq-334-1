import { create } from 'zustand'
import type { GameState, GameRecord, Difficulty, ClimberState } from '../types/game'
import { generateRoute, getHoldById, isHoldReachable, calculateStaminaCost } from '../utils/routeGenerator'

const STORAGE_KEY = 'rock-climbing-records'

function loadRecords(): GameRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveRecords(records: GameRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {
    // ignore
  }
}

const initialClimber: ClimberState = {
  leftHand: null,
  rightHand: null,
  leftFoot: null,
  rightFoot: null,
  stamina: 100,
  isMoving: false,
  movingLimb: null,
}

interface GameActions {
  startGame: (difficulty: Difficulty) => void
  selectLimb: (limb: 'leftHand' | 'rightHand' | 'leftFoot' | 'rightFoot' | null) => void
  moveLimb: (limb: 'leftHand' | 'rightHand' | 'leftFoot' | 'rightFoot', holdId: string) => void
  completeMove: () => void
  tickTime: () => void
  recoverStamina: () => void
  failGame: () => void
  winGame: () => void
  resetGame: () => void
  getReachableHolds: (limb: 'leftHand' | 'rightHand' | 'leftFoot' | 'rightFoot') => string[]
  getCurrentHeight: () => number
}

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  status: 'idle',
  climber: { ...initialClimber },
  route: null,
  timeSeconds: 0,
  maxHeight: 0,
  records: loadRecords(),
  selectedLimb: null,

  startGame: (difficulty: Difficulty) => {
    const route = generateRoute(difficulty)
    const climber: ClimberState = {
      leftHand: route.startHolds.leftHand,
      rightHand: route.startHolds.rightHand,
      leftFoot: route.startHolds.leftFoot,
      rightFoot: route.startHolds.rightFoot,
      stamina: 100,
      isMoving: false,
      movingLimb: null,
    }

    set({
      status: 'playing',
      route,
      climber,
      timeSeconds: 0,
      maxHeight: 0,
      selectedLimb: null,
    })
  },

  selectLimb: (limb) => {
    set({ selectedLimb: limb })
  },

  moveLimb: (limb, holdId) => {
    const state = get()
    if (!state.route || state.status !== 'playing') return
    if (state.climber.isMoving) return

    const currentHoldId = state.climber[limb]
    if (!currentHoldId) return

    const limbType = limb.includes('Hand') ? 'hand' : 'foot'
    if (!isHoldReachable(state.route, currentHoldId, holdId, limbType)) return

    const cost = calculateStaminaCost(state.route, currentHoldId, holdId, limbType)
    if (state.climber.stamina < cost) return

    set((s) => ({
      climber: {
        ...s.climber,
        isMoving: true,
        movingLimb: limb,
        stamina: Math.max(0, s.climber.stamina - cost),
      },
      selectedLimb: null,
    }))

    setTimeout(() => {
      const currentState = get()
      if (!currentState.route || !currentState.climber.movingLimb) return

      const movingLimb = currentState.climber.movingLimb
      const targetHold = getHoldById(currentState.route, holdId)
      const topHold = getHoldById(currentState.route, currentState.route.topHoldId)

      set((s) => {
        const limb = movingLimb as 'leftHand' | 'rightHand' | 'leftFoot' | 'rightFoot'
        const newClimber: ClimberState = {
          ...s.climber,
          [limb]: holdId,
          isMoving: false,
          movingLimb: null,
        }

        const allHolds = [
          newClimber.leftHand,
          newClimber.rightHand,
          newClimber.leftFoot,
          newClimber.rightFoot,
        ].filter(Boolean) as string[]

        const hasSupport = allHolds.length >= 2
        const hasHand = newClimber.leftHand || newClimber.rightHand
        const hasFoot = newClimber.leftFoot || newClimber.rightFoot

        if (!hasSupport || !hasHand || !hasFoot) {
          return { status: 'failed', climber: newClimber }
        }

        if (targetHold && topHold && targetHold.id === topHold.id) {
          return { status: 'success', climber: newClimber }
        }

        if (targetHold && targetHold.type === 'rest') {
          newClimber.stamina = Math.min(100, newClimber.stamina + 20)
        }

        return { climber: newClimber }
      })

      const finalState = get()
      if (finalState.status === 'success' || finalState.status === 'failed') {
        const record: GameRecord = {
          id: Date.now().toString(),
          difficulty: finalState.route!.difficulty,
          completed: finalState.status === 'success',
          timeSeconds: finalState.timeSeconds,
          maxHeight: finalState.maxHeight,
          date: new Date().toISOString(),
        }
        set((s) => {
          const newRecords = [record, ...s.records].slice(0, 10)
          saveRecords(newRecords)
          return { records: newRecords }
        })
      }
    }, 600)
  },

  completeMove: () => {
    // handled in moveLimb
  },

  tickTime: () => {
    set((s) => {
      if (s.status !== 'playing') return s
      const newTime = s.timeSeconds + 0.1
      const currentHeight = get().getCurrentHeight()
      return {
        timeSeconds: newTime,
        maxHeight: Math.max(s.maxHeight, currentHeight),
      }
    })
  },

  recoverStamina: () => {
    set((s) => {
      if (s.status !== 'playing' || s.climber.isMoving) return s
      return {
        climber: {
          ...s.climber,
          stamina: Math.min(100, s.climber.stamina + 0.5),
        },
      }
    })
  },

  failGame: () => {
    set({ status: 'failed' })
  },

  winGame: () => {
    set({ status: 'success' })
  },

  resetGame: () => {
    set({
      status: 'idle',
      climber: { ...initialClimber },
      route: null,
      timeSeconds: 0,
      maxHeight: 0,
      selectedLimb: null,
    })
  },

  getReachableHolds: (limb) => {
    const state = get()
    if (!state.route) return []

    const currentHoldId = state.climber[limb]
    if (!currentHoldId) return []

    const limbType = limb.includes('Hand') ? 'hand' : 'foot'

    return state.route.holds
      .filter((h) => h.id !== currentHoldId && isHoldReachable(state.route!, currentHoldId, h.id, limbType))
      .map((h) => h.id)
  },

  getCurrentHeight: () => {
    const state = get()
    if (!state.route) return 0

    const holdIds = [
      state.climber.leftHand,
      state.climber.rightHand,
      state.climber.leftFoot,
      state.climber.rightFoot,
    ].filter(Boolean) as string[]

    let maxY = 0
    for (const id of holdIds) {
      const hold = getHoldById(state.route, id)
      if (hold) {
        maxY = Math.max(maxY, hold.position[1])
      }
    }

    return maxY
  },
}))
