export type HoldType = 'hand' | 'foot' | 'both' | 'rest'

export type Difficulty = 'easy' | 'medium' | 'hard'

export type GameStatus = 'idle' | 'playing' | 'success' | 'failed'

export interface Hold {
  id: string
  type: HoldType
  position: [number, number, number]
  color: string
  radius: number
}

export interface RouteConfig {
  difficulty: Difficulty
  holds: Hold[]
  startHolds: {
    leftHand: string
    rightHand: string
    leftFoot: string
    rightFoot: string
  }
  topHoldId: string
  wallHeight: number
  wallWidth: number
}

export interface ClimberState {
  leftHand: string | null
  rightHand: string | null
  leftFoot: string | null
  rightFoot: string | null
  stamina: number
  isMoving: boolean
  movingLimb: 'leftHand' | 'rightHand' | 'leftFoot' | 'rightFoot' | null
}

export interface GameRecord {
  id: string
  difficulty: Difficulty
  completed: boolean
  timeSeconds: number
  maxHeight: number
  date: string
}

export interface GameState {
  status: GameStatus
  climber: ClimberState
  route: RouteConfig | null
  timeSeconds: number
  maxHeight: number
  records: GameRecord[]
  selectedLimb: 'leftHand' | 'rightHand' | 'leftFoot' | 'rightFoot' | null
}
