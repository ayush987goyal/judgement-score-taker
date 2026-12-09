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

export type GamePhase = "prediction" | "outcome" | "round-scores" | "final-scores"

export interface ActiveJudgementSession {
  version: 1
  savedAt: number
  gameState: GameState
  phase: GamePhase
  draftOutcomes: Record<number, boolean>
}

export type Suit = "Spades" | "Hearts" | "Clubs" | "Diamonds"

export const TRUMP_SUITS: Suit[] = ["Spades", "Hearts", "Clubs", "Diamonds"]

export const SUIT_SYMBOLS: Record<Suit, string> = {
  Spades: "♠️",
  Hearts: "♥️",
  Clubs: "♣️",
  Diamonds: "♦️",
}

export const MIN_PLAYERS = 2
export const MAX_PLAYERS = 26
