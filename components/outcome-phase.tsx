"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Check, X, AlertTriangle, ArrowLeft } from "lucide-react"
import type { Player } from "@/types/game"

interface OutcomePhaseProps {
  players: Player[]
  predictions: Record<number, number>
  cardsPerRound: number
  outcomes: Record<number, boolean>
  onOutcomesChange: (outcomes: Record<number, boolean>) => void
  onBackToBids?: () => void
  onSubmit: (outcomes: Record<number, boolean>) => void
}

export default function OutcomePhase({
  players,
  predictions,
  cardsPerRound,
  outcomes,
  onOutcomesChange,
  onBackToBids,
  onSubmit,
}: OutcomePhaseProps) {
  const allOutcomesSelected = players.every((p) => outcomes[p.id] !== undefined)
  const totalPredicted = players.reduce((sum, p) => sum + (predictions[p.id] ?? 0), 0)
  const allSucceeded = allOutcomesSelected && players.every((p) => outcomes[p.id] === true)
  const isImpossibleAllSuccess = allSucceeded && totalPredicted !== cardsPerRound

  const handleOutcomeSelect = (playerId: number, success: boolean) => {
    onOutcomesChange({
      ...outcomes,
      [playerId]: success,
    })
  }

  const handleSubmit = () => {
    if (allOutcomesSelected && !isImpossibleAllSuccess) {
      onSubmit(outcomes)
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-semibold text-foreground mb-2">Record Outcomes</h2>
        <p className="text-muted-foreground text-sm">
          Did each player achieve their predicted hands? ({totalPredicted} bid / {cardsPerRound} dealt)
        </p>
      </div>

      <Card className="p-6 sm:p-8 border border-border">
        <div className="space-y-3 sm:space-y-4">
          {players.map((player) => {
            const predicted = predictions[player.id] ?? 0
            const outcome = outcomes[player.id]

            return (
              <div
                key={player.id}
                className="flex items-center justify-between gap-3 p-4 bg-secondary/20 rounded-lg border border-border"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground truncate">{player.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {predicted} hand{predicted !== 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOutcomeSelect(player.id, true)}
                    className={`p-3 rounded-lg transition min-w-[44px] flex items-center justify-center ${
                      outcome === true
                        ? "bg-green-600 text-white"
                        : "bg-secondary border border-border text-muted-foreground hover:bg-secondary/80"
                    }`}
                    aria-label={`${player.name} success`}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOutcomeSelect(player.id, false)}
                    className={`p-3 rounded-lg transition min-w-[44px] flex items-center justify-center ${
                      outcome === false
                        ? "bg-red-600 text-white"
                        : "bg-secondary border border-border text-muted-foreground hover:bg-secondary/80"
                    }`}
                    aria-label={`${player.name} failed`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}

          {isImpossibleAllSuccess && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-lg border border-destructive/40 bg-destructive/10 text-sm text-foreground"
            >
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
              <p>
                Not everyone can succeed this round — total bids (<span className="font-semibold">{totalPredicted}</span>)
                don&apos;t match the <span className="font-semibold">{cardsPerRound}</span> hand
                {cardsPerRound !== 1 ? "s" : ""} dealt. Double-check who missed.
              </p>
            </div>
          )}

          <div className="space-y-2.5 pt-2">
            <Button
              onClick={handleSubmit}
              disabled={!allOutcomesSelected || isImpossibleAllSuccess}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Continue to Scores
            </Button>

            {onBackToBids && (
              <Button
                type="button"
                variant="ghost"
                onClick={onBackToBids}
                className="w-full text-muted-foreground hover:text-foreground"
                size="sm"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Back to Bids
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
