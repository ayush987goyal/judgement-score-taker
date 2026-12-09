"use client"

import { useMemo } from "react"
import PredictionPhase from "./prediction-phase"
import OutcomePhase from "./outcome-phase"
import ScoresDisplay from "./scores-display"
import type { GamePhase, GameState } from "@/types/game"

interface GameScreenProps {
  gameState: GameState
  phase: GamePhase
  draftOutcomes: Record<number, boolean>
  onSessionChange: (
    nextGameState: GameState,
    nextPhase: GamePhase,
    nextDraftOutcomes: Record<number, boolean>,
  ) => void
  onReset: () => void
  onPlayAgainSamePlayers: () => void
}

export default function GameScreen({
  gameState,
  phase,
  draftOutcomes,
  onSessionChange,
  onReset,
  onPlayAgainSamePlayers,
}: GameScreenProps) {
  const cardsPerRound = useMemo(() => {
    return gameState.numRounds - gameState.currentRound
  }, [gameState.currentRound, gameState.numRounds])

  const currentPlayer = gameState.players[gameState.currentPlayerIndex]

  const handlePredictionSubmit = (prediction: number) => {
    const clampedPrediction = Math.min(cardsPerRound, Math.max(0, prediction))
    const currentRoundPredictions = {
      ...(gameState.predictions[gameState.currentRound] ?? {}),
      [currentPlayer.id]: clampedPrediction,
    }

    const updatedGameState: GameState = {
      ...gameState,
      predictions: {
        ...gameState.predictions,
        [gameState.currentRound]: currentRoundPredictions,
      },
    }

    const allPredicted = gameState.players.every((p) => currentRoundPredictions[p.id] !== undefined)

    if (allPredicted) {
      onSessionChange(updatedGameState, "outcome", {})
    } else {
      updatedGameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length
      onSessionChange(updatedGameState, "prediction", {})
    }
  }

  const handleDraftOutcomesChange = (nextDraftOutcomes: Record<number, boolean>) => {
    onSessionChange(gameState, "outcome", nextDraftOutcomes)
  }

  const handleOutcomeSubmit = (outcomes: Record<number, boolean>) => {
    const roundScores: Record<number, number> = {}

    gameState.players.forEach((player) => {
      const predicted = gameState.predictions[gameState.currentRound]?.[player.id] ?? 0
      const succeeded = outcomes[player.id]
      roundScores[player.id] = succeeded ? 10 + predicted : 0
    })

    const updatedGameState: GameState = {
      ...gameState,
      outcomes: {
        ...gameState.outcomes,
        [gameState.currentRound]: { ...outcomes },
      },
      roundScores: {
        ...gameState.roundScores,
        [gameState.currentRound]: roundScores,
      },
      players: gameState.players.map((p) => ({
        ...p,
        score: p.score + (roundScores[p.id] ?? 0),
      })),
    }

    const nextPhase: GamePhase =
      gameState.currentRound + 1 >= gameState.numRounds ? "final-scores" : "round-scores"

    onSessionChange(updatedGameState, nextPhase, {})
  }

  const handleContinueNextRound = () => {
    const nextRound = gameState.currentRound + 1
    const updatedGameState: GameState = {
      ...gameState,
      currentRound: nextRound,
      currentPlayerIndex: nextRound % gameState.players.length,
    }
    onSessionChange(updatedGameState, "prediction", {})
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {phase === "prediction" ? (
          <PredictionPhase
            key={`${gameState.currentRound}-${currentPlayer.id}`}
            gameState={gameState}
            currentPlayer={currentPlayer}
            cardsPerRound={cardsPerRound}
            onSubmit={handlePredictionSubmit}
          />
        ) : phase === "outcome" ? (
          <OutcomePhase
            players={gameState.players}
            predictions={gameState.predictions[gameState.currentRound] ?? {}}
            outcomes={draftOutcomes}
            onOutcomesChange={handleDraftOutcomesChange}
            onSubmit={handleOutcomeSubmit}
          />
        ) : phase === "round-scores" ? (
          <ScoresDisplay gameState={gameState} isRoundComplete={true} onContinue={handleContinueNextRound} />
        ) : (
          <ScoresDisplay
            gameState={gameState}
            isRoundComplete={false}
            onPlayAgain={onReset}
            onPlayAgainSamePlayers={onPlayAgainSamePlayers}
          />
        )}
      </div>
    </div>
  )
}
