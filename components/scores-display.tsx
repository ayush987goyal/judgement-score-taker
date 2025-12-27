"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Spade as Spades } from "lucide-react"
import type { GameState } from "@/types/game"

interface ScoresDisplayProps {
  gameState: GameState
  isRoundComplete?: boolean
  onContinue?: () => void
  onPlayAgain?: () => void
}

export default function ScoresDisplay({
  gameState,
  isRoundComplete = false,
  onContinue,
  onPlayAgain,
}: ScoresDisplayProps) {
  const sortedPlayers = [...gameState.players].sort((a, b) => b.score - a.score)

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Spades className="w-6 h-6 sm:w-8 sm:h-8 text-accent" />
          <h2 className="text-2xl sm:text-4xl font-bold text-foreground">
            {isRoundComplete ? `Round ${gameState.currentRound + 1} Complete` : "Game Complete!"}
          </h2>
        </div>
        {!isRoundComplete && (
          <p className="text-muted-foreground text-sm sm:text-base">
            Best Judgement:{" "}
            <span className="font-semibold text-primary text-base sm:text-lg">{sortedPlayers[0]?.name}</span>
          </p>
        )}
      </div>

      <div className="space-y-3 sm:space-y-4">
        {sortedPlayers.map((player, idx) => (
          <Card
            key={player.id}
            className={`p-4 border border-border ${idx === 0 && !isRoundComplete ? "bg-accent/10" : ""}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-semibold text-foreground text-base sm:text-lg">
                  {!isRoundComplete && idx === 0 && "🏆 "}
                  {player.name}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl sm:text-3xl font-bold text-primary">{player.score}</p>
                <p className="text-xs text-muted-foreground">points</p>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-border grid grid-cols-4 gap-2 sm:hidden">
              {Array.from({ length: gameState.numRounds }, (_, i) => {
                const roundScore = gameState.roundScores[i]?.[player.id] ?? 0
                return (
                  <div key={i} className="text-center">
                    <p className="text-xs text-muted-foreground">R{i + 1}</p>
                    <p className="font-semibold text-sm text-foreground">{roundScore}</p>
                  </div>
                )
              })}
            </div>
          </Card>
        ))}
      </div>

      <div className="hidden sm:block">
        <Card className="p-8 border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-foreground">Player</th>
                {Array.from({ length: gameState.numRounds }, (_, i) => (
                  <th key={i} className="text-center py-3 px-2 font-semibold text-muted-foreground text-xs">
                    R{i + 1}
                    <div className="text-xs">{gameState.numRounds - i}c</div>
                  </th>
                ))}
                <th className="text-right py-3 px-4 font-semibold text-foreground">Total</th>
              </tr>
            </thead>
            <tbody>
              {sortedPlayers.map((player, idx) => (
                <tr
                  key={player.id}
                  className={`border-b border-border ${idx === 0 && !isRoundComplete ? "bg-accent/10" : ""}`}
                >
                  <td className="py-4 px-4 font-medium text-foreground">{player.name}</td>
                  {Array.from({ length: gameState.numRounds }, (_, i) => {
                    const roundScore = gameState.roundScores[i]?.[player.id] ?? 0
                    return (
                      <td key={i} className="text-center py-4 px-2 text-muted-foreground">
                        {roundScore}
                      </td>
                    )
                  })}
                  <td className="text-right py-4 px-4 font-bold text-primary">{player.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Button
        onClick={isRoundComplete ? onContinue : onPlayAgain}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
      >
        {isRoundComplete ? "Next Round" : "Play Again"}
      </Button>
    </div>
  )
}
