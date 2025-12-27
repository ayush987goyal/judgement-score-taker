"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Spade as Spades, Trophy, Target, TrendingUp, ChevronDown, ChevronUp } from "lucide-react"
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
  const [showDetails, setShowDetails] = useState(false)
  const sortedPlayers = [...gameState.players].sort((a, b) => b.score - a.score)

  // Calculate player statistics
  const getPlayerStats = (playerId: number) => {
    let correctPredictions = 0
    let totalRounds = 0
    
    for (let round = 0; round <= gameState.currentRound; round++) {
      if (gameState.predictions[round]?.[playerId] !== undefined && 
          gameState.outcomes[round]?.[playerId] !== undefined) {
        totalRounds++
        if (gameState.outcomes[round][playerId]) {
          correctPredictions++
        }
      }
    }
    
    return {
      accuracy: totalRounds > 0 ? Math.round((correctPredictions / totalRounds) * 100) : 0,
      correctPredictions,
      totalRounds
    }
  }

  // Find best predictor (highest accuracy)
  const bestPredictor = sortedPlayers.reduce((best, player) => {
    const stats = getPlayerStats(player.id)
    const bestStats = getPlayerStats(best.id)
    return stats.accuracy > bestStats.accuracy ? player : best
  })

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Spades className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
          <h2 className="text-2xl sm:text-4xl font-bold text-foreground">
            {isRoundComplete ? `Round ${gameState.currentRound + 1} Complete` : "Game Complete!"}
          </h2>
        </div>
      </div>

      {/* Podium Style Winner Display for Game Complete */}
      {!isRoundComplete && sortedPlayers.length >= 3 && (
        <div className="flex items-end justify-center gap-2 sm:gap-4 mb-6">
          {/* Second Place */}
          <div className="text-center">
            <div className="w-16 h-12 sm:w-20 sm:h-16 bg-gray-400 rounded-t flex items-end justify-center">
              <span className="text-white font-bold text-sm sm:text-base mb-1">2</span>
            </div>
            <p className="text-xs sm:text-sm font-medium mt-2 truncate max-w-[80px]">{sortedPlayers[1].name}</p>
            <p className="text-lg sm:text-xl font-bold text-primary">{sortedPlayers[1].score}</p>
          </div>
          
          {/* First Place */}
          <div className="text-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-yellow-500 rounded-t flex items-end justify-center relative">
              <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-900 mb-2" />
            </div>
            <p className="text-sm sm:text-base font-bold mt-2 truncate max-w-[100px]">{sortedPlayers[0].name}</p>
            <p className="text-2xl sm:text-3xl font-bold text-primary">{sortedPlayers[0].score}</p>
          </div>
          
          {/* Third Place */}
          <div className="text-center">
            <div className="w-16 h-8 sm:w-20 sm:h-12 bg-amber-600 rounded-t flex items-end justify-center">
              <span className="text-white font-bold text-sm sm:text-base mb-1">3</span>
            </div>
            <p className="text-xs sm:text-sm font-medium mt-2 truncate max-w-[80px]">{sortedPlayers[2].name}</p>
            <p className="text-lg sm:text-xl font-bold text-primary">{sortedPlayers[2].score}</p>
          </div>
        </div>
      )}

      {/* Compact Standings */}
      <Card className="p-4 sm:p-6 border border-border">
        <div className="space-y-3">
          {sortedPlayers.map((player, idx) => {
            const stats = getPlayerStats(player.id)
            return (
              <div
                key={player.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  idx === 0 && !isRoundComplete ? "bg-accent/20 border border-accent/30" : "bg-secondary/10"
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex-shrink-0">
                    <span className="text-lg sm:text-xl font-bold text-muted-foreground">#{idx + 1}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground text-sm sm:text-base truncate">
                      {player.name}
                      {idx === 0 && !isRoundComplete && " 🏆"}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        {stats.accuracy}% accuracy
                      </span>
                      <span>{stats.correctPredictions}/{stats.totalRounds} correct</span>
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xl sm:text-2xl font-bold text-primary">{player.score}</p>
                  <p className="text-xs text-muted-foreground">points</p>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Game Insights */}
      {!isRoundComplete && (
        <Card className="p-4 sm:p-6 border border-border bg-gradient-to-r from-accent/10 to-primary/10">
          <div className="text-center">
            <TrendingUp className="w-6 h-6 mx-auto mb-2 text-accent" />
            <p className="text-sm text-muted-foreground mb-1">Best Predictor</p>
            <p className="font-semibold text-foreground">
              {bestPredictor.name} ({getPlayerStats(bestPredictor.id).accuracy}% accuracy)
            </p>
          </div>
        </Card>
      )}

      {/* Expandable Round Details */}
      <div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-center gap-2 p-3 text-sm text-muted-foreground hover:text-foreground transition"
        >
          {showDetails ? "Hide" : "Show"} Round Details
          {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        
        {showDetails && (
          <Card className="p-4 sm:p-6 border border-border mt-3">
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2 font-medium text-foreground">Player</th>
                    {Array.from({ length: gameState.numRounds }, (_, i) => (
                      <th key={i} className="text-center py-2 px-1 font-medium text-muted-foreground">
                        R{i + 1}
                        <div className="text-xs font-normal">{gameState.numRounds - i}c</div>
                      </th>
                    ))}
                    <th className="text-right py-2 px-2 font-medium text-foreground">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedPlayers.map((player) => (
                    <tr key={player.id} className="border-b border-border/50">
                      <td className="py-3 px-2 font-medium text-foreground">{player.name}</td>
                      {Array.from({ length: gameState.numRounds }, (_, i) => {
                        const roundScore = gameState.roundScores[i]?.[player.id] ?? 0
                        const hasPlayed = i <= gameState.currentRound
                        return (
                          <td key={i} className={`text-center py-3 px-1 ${
                            hasPlayed ? "text-foreground" : "text-muted-foreground/50"
                          }`}>
                            {hasPlayed ? roundScore : "-"}
                          </td>
                        )
                      })}
                      <td className="text-right py-3 px-2 font-bold text-primary">{player.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      <Button
        onClick={isRoundComplete ? onContinue : onPlayAgain}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
        size="lg"
      >
        {isRoundComplete ? "Next Round" : "Play Again"}
      </Button>
    </div>
  )
}
