export interface Player {
  id: number
  name: string
  score: number
}

export interface GameState {
  players: Player[]
  numRounds: number
  currentRound: number
  currentPlayerIndex: number
  predictions: Record<number, Record<number, number>>
  outcomes: Record<number, Record<number, boolean>>
  roundScores: Record<number, Record<number, number>>
}

export type GamePhase = "prediction" | "outcome" | "scores"
