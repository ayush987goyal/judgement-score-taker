"use client"

import { useState, useMemo } from "react"
import PredictionPhase from "./prediction-phase"
import OutcomePhase from "./outcome-phase"
import ScoresDisplay from "./scores-display"
import type { GameState } from "@/types/game"

interface GameScreenProps {
  gameState: GameState
  setGameState: (state: GameState) => void
  onReset: () => void
}

type PhaseType = "prediction" | "outcome" | "round-scores" | "final-scores"

export default function GameScreen({ gameState, setGameState, onReset }: GameScreenProps) {
  const [phase, setPhase] = useState<PhaseType>("prediction")

  const cardsPerRound = useMemo(() => {
    return gameState.numRounds - gameState.currentRound
  }, [gameState.currentRound, gameState.numRounds])

  const currentPlayer = gameState.players[gameState.currentPlayerIndex]

  const handlePredictionSubmit = (prediction: number) => {
    // Create updated game state with new prediction
    const updatedGameState = { ...gameState }
    updatedGameState.predictions = { ...gameState.predictions }
    
    if (!updatedGameState.predictions[gameState.currentRound]) {
      updatedGameState.predictions[gameState.currentRound] = {}
    } else {
      updatedGameState.predictions[gameState.currentRound] = { ...updatedGameState.predictions[gameState.currentRound] }
    }
    
    updatedGameState.predictions[gameState.currentRound][currentPlayer.id] = prediction

    // Check if all players have predicted
    const allPredicted = gameState.players.every(
      (p) => updatedGameState.predictions[gameState.currentRound][p.id] !== undefined,
    )

    if (allPredicted) {
      // Move to outcome phase
      setGameState(updatedGameState)
      setPhase("outcome")
    } else {
      // Move to next player
      updatedGameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length
      setGameState(updatedGameState)
    }
  }

  const handleOutcomeSubmit = (outcomes: Record<number, boolean>) => {
    // Calculate scores for this round
    const roundScores: Record<number, number> = {}

    gameState.players.forEach((player) => {
      const predicted = gameState.predictions[gameState.currentRound][player.id] ?? 0
      const succeeded = outcomes[player.id]
      roundScores[player.id] = succeeded ? 10 + predicted : 0
    })

    // Update game state
    const updatedGameState = { ...gameState }
    updatedGameState.outcomes[gameState.currentRound] = outcomes
    updatedGameState.roundScores[gameState.currentRound] = roundScores

    // Update total scores
    updatedGameState.players = updatedGameState.players.map((p) => ({
      ...p,
      score: p.score + (roundScores[p.id] ?? 0),
    }))

    setGameState(updatedGameState)

    if (gameState.currentRound + 1 >= gameState.numRounds) {
      setPhase("final-scores")
    } else {
      setPhase("round-scores")
    }
  }

  const handleContinueNextRound = () => {
    const updatedGameState = { ...gameState }
    updatedGameState.currentRound += 1
    // The starting player for each round rotates: round 0 starts with player 0, round 1 with player 1, etc.
    updatedGameState.currentPlayerIndex = updatedGameState.currentRound % gameState.players.length
    setGameState(updatedGameState)
    setPhase("prediction")
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {phase === "prediction" ? (
          <PredictionPhase
            gameState={gameState}
            currentPlayer={currentPlayer}
            cardsPerRound={cardsPerRound}
            onSubmit={handlePredictionSubmit}
          />
        ) : phase === "outcome" ? (
          <OutcomePhase
            players={gameState.players}
            predictions={gameState.predictions[gameState.currentRound]}
            onSubmit={handleOutcomeSubmit}
          />
        ) : phase === "round-scores" ? (
          <ScoresDisplay gameState={gameState} isRoundComplete={true} onContinue={handleContinueNextRound} />
        ) : (
          <ScoresDisplay gameState={gameState} isRoundComplete={false} onPlayAgain={onReset} />
        )}
      </div>
    </div>
  )
}
