"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Minus, Spade, Heart, Club, Diamond } from "lucide-react"
import type { GameState, Player } from "@/types/game"
import { TRUMP_SUITS, SUIT_SYMBOLS, type Suit } from "@/types/game"

interface PredictionPhaseProps {
  gameState: GameState
  currentPlayer: Player
  cardsPerRound: number
  onSubmit: (playerPrediction: number) => void
}

export default function PredictionPhase({ gameState, currentPlayer, cardsPerRound, onSubmit }: PredictionPhaseProps) {
  const [currentPrediction, setCurrentPrediction] = useState<number>(0)
  const [showError, setShowError] = useState(false)

  // Reset state when current player changes
  const [lastPlayerId, setLastPlayerId] = useState<number | null>(null)
  if (currentPlayer.id !== lastPlayerId) {
    setCurrentPrediction(0)
    setShowError(false)
    setLastPlayerId(currentPlayer.id)
  }

  // Calculate current trump suit
  const currentTrumpSuit = TRUMP_SUITS[gameState.currentRound % TRUMP_SUITS.length]
  
  // Get the corresponding icon component
  const getSuitIcon = (suit: Suit) => {
    switch (suit) {
      case "Spades": return Spade
      case "Hearts": return Heart
      case "Clubs": return Club
      case "Diamonds": return Diamond
      default: return Spade
    }
  }
  
  const TrumpIcon = getSuitIcon(currentTrumpSuit)

  const currentRoundPredictions = gameState.predictions[gameState.currentRound] || {}
  
  const previousPredictionsSum = useMemo(() => {
    return Object.values(currentRoundPredictions).reduce((sum, prediction) => sum + prediction, 0)
  }, [currentRoundPredictions, gameState.currentRound])

  const playersWhoHavePredicted = Object.keys(currentRoundPredictions).length
  const isLastPlayer = playersWhoHavePredicted === gameState.players.length - 1

  const invalidPredictionForLastPlayer = isLastPlayer
    ? previousPredictionsSum + currentPrediction === cardsPerRound
    : false

  const handlePredictionChange = (value: string) => {
    const numValue = value === "" ? 0 : Number(value)
    setCurrentPrediction(Math.max(0, numValue))
    setShowError(false)
  }

  const handlePredictionKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleSubmit()
    }
  }

  const incrementPrediction = () => {
    setCurrentPrediction(currentPrediction + 1)
    setShowError(false)
  }

  const decrementPrediction = () => {
    if (currentPrediction > 0) {
      setCurrentPrediction(currentPrediction - 1)
      setShowError(false)
    }
  }

  const handleSubmit = () => {
    if (invalidPredictionForLastPlayer) {
      setShowError(true)
      return
    }

    onSubmit(currentPrediction)
  }

  const remainingPlayers = gameState.players.length - playersWhoHavePredicted - 1

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-6 sm:space-y-8">
      <div className="text-center space-y-3">
        <h2 className="text-2xl sm:text-3xl font-semibold text-foreground">
          Round {gameState.currentRound + 1} of {gameState.numRounds}
        </h2>
        <div className="flex items-center justify-center gap-2 text-lg sm:text-xl">
          <span className="text-muted-foreground">Trump:</span>
          <TrumpIcon 
            className={`w-6 h-6 sm:w-8 sm:h-8 ${
              currentTrumpSuit === 'Hearts' || currentTrumpSuit === 'Diamonds' 
                ? 'text-red-500' 
                : 'text-foreground'
            }`} 
          />
          <span className="font-semibold text-foreground">{currentTrumpSuit}</span>
        </div>
        <p className="text-muted-foreground text-sm">
          {cardsPerRound} hand{cardsPerRound !== 1 ? "s" : ""} per player
        </p>
      </div>

      <Card className="w-full max-w-2xl p-6 sm:p-8 border border-border">
        <div className="space-y-6 sm:space-y-8">
          <div className="text-center">
            <p className="text-muted-foreground text-sm mb-2">Current Player</p>
            <p className="text-3xl sm:text-4xl font-bold text-primary">{currentPlayer.name}</p>
          </div>

          {playersWhoHavePredicted > 0 && (
            <div className="bg-secondary/30 border border-secondary rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-3">Previous predictions</p>
              <div className="flex flex-wrap gap-3">
                {gameState.players
                  .filter((player) => {
                    const predictions = gameState.predictions[gameState.currentRound] || {}
                    return predictions[player.id] !== undefined
                  })
                  .map((player) => {
                    const predictions = gameState.predictions[gameState.currentRound] || {}
                    const predicted = predictions[player.id]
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
                value={currentPrediction}
                onChange={(e) => handlePredictionChange(e.target.value)}
                onKeyDown={handlePredictionKeyDown}
                className="w-20 text-center bg-background border-border text-2xl font-semibold"
                autoFocus
                enterKeyHint="done"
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

          {isLastPlayer && previousPredictionsSum <= cardsPerRound && (
            <div className="mt-6 p-4 bg-accent/10 border border-accent rounded-lg text-sm">
              <p className="text-foreground">
                You cannot predict exactly <span className="font-bold">{cardsPerRound - previousPredictionsSum}</span> hand(s)
              </p>
              <p className="text-muted-foreground mt-1">
                Current sum (excluding you): <span className="font-semibold">{previousPredictionsSum}</span>
              </p>
            </div>
          )}

          <Button
            onClick={handleSubmit}
            disabled={invalidPredictionForLastPlayer}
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
