"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Check, X } from "lucide-react"
import type { Player } from "@/types/game"

interface OutcomePhaseProps {
  players: Player[]
  predictions: Record<number, number>
  outcomes: Record<number, boolean>
  onOutcomesChange: (outcomes: Record<number, boolean>) => void
  onSubmit: (outcomes: Record<number, boolean>) => void
}

export default function OutcomePhase({
  players,
  predictions,
  outcomes,
  onOutcomesChange,
  onSubmit,
}: OutcomePhaseProps) {
  const allOutcomesSelected = players.every((p) => outcomes[p.id] !== undefined)

  const handleOutcomeSelect = (playerId: number, success: boolean) => {
    onOutcomesChange({
      ...outcomes,
      [playerId]: success,
    })
  }

  const handleSubmit = () => {
    if (allOutcomesSelected) {
      onSubmit(outcomes)
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-semibold text-foreground mb-2">Record Outcomes</h2>
        <p className="text-muted-foreground text-sm">Did each player achieve their predicted hands?</p>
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

          <Button
            onClick={handleSubmit}
            disabled={!allOutcomesSelected}
            className="w-full mt-6 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Continue to Scores
          </Button>
        </div>
      </Card>
    </div>
  )
}
