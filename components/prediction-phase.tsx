"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Minus } from "lucide-react"
import type { GameState, Player } from "@/types/game"

interface PredictionPhaseProps {
  gameState: GameState
  currentPlayer: Player
  cardsPerRound: number
  onSubmit: (playerPrediction: number) => void
}

export default function PredictionPhase({ gameState, currentPlayer, cardsPerRound, onSubmit }: PredictionPhaseProps) {
  const [currentPrediction, setCurrentPrediction] = useState<number | null>(null)
  const [showError, setShowError] = useState(false)

  const previousPredictionsSum = useMemo(() => {
    const previousPlayers = gameState.players.slice(0, gameState.currentPlayerIndex)
    return previousPlayers.reduce((sum, player) => {
      const predictions = gameState.predictions[gameState.currentRound] || {}
      return sum + (predictions[player.id] ?? 0)
    }, 0)
  }, [gameState, gameState.currentRound, gameState.currentPlayerIndex])

  const isLastPlayer = gameState.currentPlayerIndex === gameState.players.length - 1

  const invalidPredictionForLastPlayer = isLastPlayer
    ? previousPredictionsSum + (currentPrediction ?? 0) === cardsPerRound
    : false

  const handlePredictionChange = (value: string) => {
    const numValue = value === "" ? null : Number(value)
    if (numValue === null) {
      setCurrentPrediction(null)
    } else {
      setCurrentPrediction(Math.max(0, Math.min(numValue, cardsPerRound)))
    }
    setShowError(false)
  }

  const incrementPrediction = () => {
    const current = currentPrediction ?? 0
    if (current < cardsPerRound) {
      setCurrentPrediction(current + 1)
      setShowError(false)
    }
  }

  const decrementPrediction = () => {
    const current = currentPrediction ?? 0
    if (current > 0) {
      setCurrentPrediction(current - 1)
      setShowError(false)
    }
  }

  const handleSubmit = () => {
    if (currentPrediction === null) {
      return
    }

    if (invalidPredictionForLastPlayer) {
      setShowError(true)
      return
    }

    onSubmit(currentPrediction)
  }

  const remainingPlayers = gameState.players.length - gameState.currentPlayerIndex - 1

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-semibold text-foreground mb-2">
          Round {gameState.currentRound + 1} of {gameState.numRounds}
        </h2>
        <p className="text-muted-foreground text-sm">
          {cardsPerRound} hand{cardsPerRound !== 1 ? "s" : ""} per player
        </p>
      </div>

      <Card className="p-6 sm:p-8 border border-border">
        <div className="space-y-6 sm:space-y-8">
          <div className="text-center">
            <p className="text-muted-foreground text-sm mb-2">Current Player</p>
            <p className="text-3xl sm:text-4xl font-bold text-primary">{currentPlayer.name}</p>
          </div>

          {gameState.currentPlayerIndex > 0 && (
            <div className="bg-secondary/30 border border-secondary rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-3">Previous predictions</p>
              <div className="flex flex-wrap gap-3">
                {gameState.players.slice(0, gameState.currentPlayerIndex).map((player) => {
                  const predictions = gameState.predictions[gameState.currentRound] || {}
                  const predicted = predictions[player.id] ?? 0
                  return (
                    <div key={player.id} className="text-sm">
                      <span className="text-foreground font-medium">{player.name}:</span>{" "}
                      <span className="text-primary font-semibold">{predicted}</span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-3 pt-3 border-t border-secondary">
                <p className="text-sm text-foreground">
                  Total: <span className="font-semibold text-primary">{previousPredictionsSum}</span> / {cardsPerRound}{" "}
                  hands
                </p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <label className="block text-sm font-medium text-foreground text-center">
              How many hands will you make?
            </label>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={decrementPrediction}
                className="p-2 hover:bg-secondary rounded transition"
                aria-label="Decrease prediction"
              >
                <Minus className="w-5 h-5 text-muted-foreground" />
              </button>
              <Input
                type="number"
                min="0"
                max={cardsPerRound}
                value={currentPrediction ?? ""}
                onChange={(e) => handlePredictionChange(e.target.value)}
                placeholder="0"
                className="w-20 text-center bg-background border-border text-2xl font-semibold"
              />
              <button
                onClick={incrementPrediction}
                className="p-2 hover:bg-secondary rounded transition"
                aria-label="Increase prediction"
              >
                <Plus className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
          </div>

          {isLastPlayer && (
            <div className="mt-6 p-4 bg-accent/10 border border-accent rounded-lg text-sm">
              <p className="text-foreground">
                Current sum (excluding you): <span className="font-semibold">{previousPredictionsSum}</span>
              </p>
              <p className="text-muted-foreground mt-1">
                You cannot predict {cardsPerRound - previousPredictionsSum} hand
                {cardsPerRound - previousPredictionsSum !== 1 ? "s" : ""}
              </p>
            </div>
          )}

          {showError && isLastPlayer && (
            <div className="p-4 bg-destructive/10 border border-destructive rounded-lg text-sm">
              <p className="text-destructive">
                Your prediction would make the total equal {cardsPerRound}. Choose a different number.
              </p>
            </div>
          )}

          <Button
            onClick={handleSubmit}
            disabled={currentPrediction === null || invalidPredictionForLastPlayer}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            size="lg"
          >
            Confirm Prediction
          </Button>
        </div>
      </Card>

      {remainingPlayers > 0 && (
        <div className="text-center text-sm text-muted-foreground">
          {remainingPlayers} more player{remainingPlayers !== 1 ? "s" : ""} to go
        </div>
      )}
    </div>
  )
}
