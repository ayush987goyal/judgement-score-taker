"use client"

import { useState, useMemo, useEffect } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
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
  const [confirmEndGame, setConfirmEndGame] = useState(false)
  const [prefillBid, setPrefillBid] = useState<{ round: number; playerId: number; value: number } | null>(null)

  const cardsPerRound = useMemo(() => {
    return gameState.numRounds - gameState.currentRound
  }, [gameState.currentRound, gameState.numRounds])

  const currentPlayer = gameState.players[gameState.currentPlayerIndex]

  useEffect(() => {
    if (!confirmEndGame) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setConfirmEndGame(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [confirmEndGame])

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

    setPrefillBid(null)

    const allPredicted = gameState.players.every((p) => currentRoundPredictions[p.id] !== undefined)

    if (allPredicted) {
      onSessionChange(updatedGameState, "outcome", {})
    } else {
      updatedGameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length
      onSessionChange(updatedGameState, "prediction", {})
    }
  }

  const handlePreviousBidder = () => {
    const currentRoundPredictions = gameState.predictions[gameState.currentRound] ?? {}
    if (Object.keys(currentRoundPredictions).length === 0) return

    const playerCount = gameState.players.length
    const prevPlayerIndex = (gameState.currentPlayerIndex - 1 + playerCount) % playerCount
    const prevPlayer = gameState.players[prevPlayerIndex]
    const prevBid = currentRoundPredictions[prevPlayer.id]

    const nextRoundPredictions = { ...currentRoundPredictions }
    delete nextRoundPredictions[prevPlayer.id]

    const updatedGameState: GameState = {
      ...gameState,
      currentPlayerIndex: prevPlayerIndex,
      predictions: {
        ...gameState.predictions,
        [gameState.currentRound]: nextRoundPredictions,
      },
    }

    setPrefillBid(
      typeof prevBid === "number"
        ? { round: gameState.currentRound, playerId: prevPlayer.id, value: prevBid }
        : null,
    )
    onSessionChange(updatedGameState, "prediction", {})
  }

  const handleBackToBids = () => {
    const playerCount = gameState.players.length
    const startPlayerIndex = gameState.currentRound % playerCount
    const lastBidderIndex = (startPlayerIndex + playerCount - 1) % playerCount
    const lastBidder = gameState.players[lastBidderIndex]
    const currentRoundPredictions = gameState.predictions[gameState.currentRound] ?? {}
    const lastBid = currentRoundPredictions[lastBidder.id]

    const nextRoundPredictions = { ...currentRoundPredictions }
    delete nextRoundPredictions[lastBidder.id]

    const updatedGameState: GameState = {
      ...gameState,
      currentPlayerIndex: lastBidderIndex,
      predictions: {
        ...gameState.predictions,
        [gameState.currentRound]: nextRoundPredictions,
      },
    }

    setPrefillBid(
      typeof lastBid === "number"
        ? { round: gameState.currentRound, playerId: lastBidder.id, value: lastBid }
        : null,
    )
    onSessionChange(updatedGameState, "prediction", {})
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
    setPrefillBid(null)
    onSessionChange(updatedGameState, "prediction", {})
  }

  const initialPrediction =
    prefillBid && prefillBid.round === gameState.currentRound && prefillBid.playerId === currentPlayer.id
      ? prefillBid.value
      : 0

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {phase !== "final-scores" && (
          <div className="flex justify-end mb-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setConfirmEndGame(true)}
              className="text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              End Game
            </Button>
          </div>
        )}

        {confirmEndGame && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="end-game-title"
            aria-describedby="end-game-description"
            onClick={() => setConfirmEndGame(false)}
          >
            <Card
              className="w-full max-w-sm p-6 border border-border bg-card shadow-lg space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-1.5">
                <h3 id="end-game-title" className="text-lg font-semibold text-foreground">
                  End current game?
                </h3>
                <p id="end-game-description" className="text-sm text-muted-foreground">
                  All scores from Round 1 through Round {gameState.currentRound + 1} will be cleared and you&apos;ll
                  return to setup.
                </p>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setConfirmEndGame(false)}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    setConfirmEndGame(false)
                    onReset()
                  }}
                >
                  End Game
                </Button>
              </div>
            </Card>
          </div>
        )}

        {phase === "prediction" ? (
          <PredictionPhase
            key={`${gameState.currentRound}-${currentPlayer.id}`}
            gameState={gameState}
            currentPlayer={currentPlayer}
            cardsPerRound={cardsPerRound}
            initialPrediction={initialPrediction}
            onBack={handlePreviousBidder}
            onSubmit={handlePredictionSubmit}
          />
        ) : phase === "outcome" ? (
          <OutcomePhase
            players={gameState.players}
            predictions={gameState.predictions[gameState.currentRound] ?? {}}
            cardsPerRound={cardsPerRound}
            outcomes={draftOutcomes}
            onOutcomesChange={handleDraftOutcomesChange}
            onBackToBids={handleBackToBids}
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
