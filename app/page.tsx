"use client"

import { useState } from "react"
import SetupScreen from "@/components/setup-screen"
import GameScreen from "@/components/game-screen"
import type { GameState, Player } from "@/types/game"

export default function Home() {
  const [gameState, setGameState] = useState<GameState | null>(null)

  const handleGameSetup = (players: Player[]) => {
    const numRounds = Math.floor(52 / players.length)
    setGameState({
      players: players.map((p, i) => ({ ...p, id: i, score: 0 })),
      numRounds,
      currentRound: 0,
      currentPlayerIndex: 0,
      predictions: {},
      outcomes: {},
      roundScores: {},
    })
  }

  const handleGameReset = () => {
    setGameState(null)
  }

  if (!gameState) {
    return <SetupScreen onSetupComplete={handleGameSetup} />
  }

  return <GameScreen gameState={gameState} setGameState={setGameState} onReset={handleGameReset} />
}
