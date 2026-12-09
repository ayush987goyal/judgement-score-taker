"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Spade as Spades,
  Trophy,
  Target,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react"
import {
  formatShareSummary,
  getBestPredictors,
  getCumulativeScoreSeries,
  getRankedPlayers,
  type PlayerScoreSeries,
} from "@/lib/scoring"
import type { GameState } from "@/types/game"

interface ScoresDisplayProps {
  gameState: GameState
  isRoundComplete?: boolean
  onContinue?: () => void
  onPlayAgain?: () => void
  onPlayAgainSamePlayers?: () => void
}

const SERIES_COLORS = [
  "#2563eb",
  "#ea580c",
  "#16a34a",
  "#9333ea",
  "#dc2626",
  "#0891b2",
  "#ca8a04",
  "#db2777",
]

function ScoreProgressionChart({ series, totalRounds }: { series: PlayerScoreSeries[]; totalRounds: number }) {
  const maxRoundCount = Math.max(...series.map((s) => s.points.length), 0)
  if (maxRoundCount < 2) return null

  const maxScore = Math.max(...series.flatMap((s) => s.points), 10)
  const width = 460
  const height = 180
  const padLeft = 36
  const padRight = 16
  const padTop = 14
  const padBottom = 26
  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  const xFor = (roundIdx: number) =>
    maxRoundCount <= 1 ? padLeft : padLeft + (roundIdx / (maxRoundCount - 1)) * plotW
  const yFor = (score: number) => padTop + plotH - (score / maxScore) * plotH

  const yTicks = [0, Math.round(maxScore / 2), maxScore]

  return (
    <Card className="p-4 sm:p-6 border border-border">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">Score Progression</h3>
        <span className="text-xs text-muted-foreground">
          {maxRoundCount} of {totalRounds} rounds
        </span>
      </div>
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-52"
          role="img"
          aria-label="Cumulative score progression by round"
        >
          {yTicks.map((tick) => {
            const y = yFor(tick)
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity={0.12}
                  strokeDasharray={tick === 0 ? undefined : "3 3"}
                />
                <text
                  x={padLeft - 6}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize={10}
                  fill="currentColor"
                  fillOpacity={0.55}
                >
                  {tick}
                </text>
              </g>
            )
          })}

          {Array.from({ length: maxRoundCount }, (_, idx) => {
            const showLabel =
              maxRoundCount <= 8 || idx === 0 || idx === maxRoundCount - 1 || idx % Math.ceil(maxRoundCount / 6) === 0
            if (!showLabel) return null
            return (
              <text
                key={idx}
                x={xFor(idx)}
                y={height - 6}
                textAnchor="middle"
                fontSize={10}
                fill="currentColor"
                fillOpacity={0.55}
              >
                R{idx + 1}
              </text>
            )
          })}

          {series.map((s, idx) => {
            const color = SERIES_COLORS[idx % SERIES_COLORS.length]
            const d = s.points
              .map((pt, rIdx) => `${rIdx === 0 ? "M" : "L"} ${xFor(rIdx).toFixed(1)} ${yFor(pt).toFixed(1)}`)
              .join(" ")
            return (
              <g key={s.player.id}>
                <path d={d} fill="none" stroke={color} strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" />
                {s.points.map((pt, rIdx) => (
                  <circle key={rIdx} cx={xFor(rIdx)} cy={yFor(pt)} r={2.5} fill={color} />
                ))}
              </g>
            )
          })}
        </svg>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 pt-3 border-t border-border">
        {series.map((s, idx) => {
          const color = SERIES_COLORS[idx % SERIES_COLORS.length]
          return (
            <div key={s.player.id} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="inline-block w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
              <span className="truncate max-w-[120px]">{s.player.name}</span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

export default function ScoresDisplay({
  gameState,
  isRoundComplete = false,
  onContinue,
  onPlayAgain,
  onPlayAgainSamePlayers,
}: ScoresDisplayProps) {
  const [showDetails, setShowDetails] = useState(false)
  const [copied, setCopied] = useState(false)

  const rankedPlayers = getRankedPlayers(gameState)
  const winners = rankedPlayers.filter((entry) => entry.rank === 1)
  const isCoWinner = winners.length > 1
  const bestPredictors = getBestPredictors(rankedPlayers)
  const scoreSeries = getCumulativeScoreSeries(gameState)

  const showClassicPodium = !isRoundComplete && rankedPlayers.length >= 3 && !isCoWinner

  const handleCopySummary = async () => {
    const summary = formatShareSummary(gameState)
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement("textarea")
      textarea.value = summary
      textarea.style.position = "fixed"
      textarea.style.opacity = "0"
      document.body.appendChild(textarea)
      textarea.select()
      try {
        document.execCommand("copy")
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      } finally {
        document.body.removeChild(textarea)
      }
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Spades className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
          <h2 className="text-2xl sm:text-4xl font-bold text-foreground">
            {isRoundComplete ? `Round ${gameState.currentRound + 1} Complete` : "Game Complete!"}
          </h2>
        </div>
        {!isRoundComplete && isCoWinner && (
          <p className="text-sm sm:text-base font-medium text-primary">
            🤝 Tied for 1st: {winners.map((w) => w.player.name).join(" & ")} ({winners[0].player.score} pts)
          </p>
        )}
      </div>

      {/* Podium Style Winner Display for Game Complete (when 1st place is not tied) */}
      {showClassicPodium && (
        <div className="flex items-end justify-center gap-2 sm:gap-4 mb-6">
          {/* Second Slot */}
          <div className="text-center">
            <div className="w-16 h-12 sm:w-20 sm:h-16 bg-gray-400 rounded-t flex items-end justify-center">
              <span className="text-white font-bold text-sm sm:text-base mb-1">#{rankedPlayers[1].rank}</span>
            </div>
            <p className="text-xs sm:text-sm font-medium mt-2 truncate max-w-[80px]">{rankedPlayers[1].player.name}</p>
            <p className="text-lg sm:text-xl font-bold text-primary">{rankedPlayers[1].player.score}</p>
          </div>

          {/* First Place */}
          <div className="text-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-yellow-500 rounded-t flex items-end justify-center relative">
              <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-900 mb-2" />
            </div>
            <p className="text-sm sm:text-base font-bold mt-2 truncate max-w-[100px]">{rankedPlayers[0].player.name}</p>
            <p className="text-2xl sm:text-3xl font-bold text-primary">{rankedPlayers[0].player.score}</p>
          </div>

          {/* Third Slot */}
          <div className="text-center">
            <div className="w-16 h-8 sm:w-20 sm:h-12 bg-amber-600 rounded-t flex items-end justify-center">
              <span className="text-white font-bold text-sm sm:text-base mb-1">#{rankedPlayers[2].rank}</span>
            </div>
            <p className="text-xs sm:text-sm font-medium mt-2 truncate max-w-[80px]">{rankedPlayers[2].player.name}</p>
            <p className="text-lg sm:text-xl font-bold text-primary">{rankedPlayers[2].player.score}</p>
          </div>
        </div>
      )}

      {/* Compact Standings (tie-aware competition ranking) */}
      <Card className="p-4 sm:p-6 border border-border">
        <div className="space-y-3">
          {rankedPlayers.map(({ player, rank, isTied, stats }) => {
            const isWinnerRow = rank === 1 && !isRoundComplete
            return (
              <div
                key={player.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  isWinnerRow ? "bg-accent/20 border border-accent/30" : "bg-secondary/10"
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex-shrink-0 min-w-[2.25rem]">
                    <span className="text-lg sm:text-xl font-bold text-muted-foreground">
                      {isTied ? `T#${rank}` : `#${rank}`}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground text-sm sm:text-base truncate">
                      {player.name}
                      {isWinnerRow && (isCoWinner ? " 🤝" : " 🏆")}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        {stats.accuracy}% accuracy
                      </span>
                      <span>
                        {stats.correctPredictions}/{stats.totalRounds} correct
                      </span>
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

      {/* Game Insights & Score Progression on Game Complete */}
      {!isRoundComplete && bestPredictors.length > 0 && (
        <Card className="p-4 sm:p-6 border border-border bg-gradient-to-r from-accent/10 to-primary/10">
          <div className="text-center">
            <TrendingUp className="w-6 h-6 mx-auto mb-2 text-accent" />
            <p className="text-sm text-muted-foreground mb-1">
              {bestPredictors.length > 1 ? "Best Predictors" : "Best Predictor"}
            </p>
            <p className="font-semibold text-foreground">
              {bestPredictors.map((b) => b.player.name).join(" & ")} ({bestPredictors[0].stats.accuracy}% accuracy)
            </p>
          </div>
        </Card>
      )}

      {!isRoundComplete && <ScoreProgressionChart series={scoreSeries} totalRounds={gameState.numRounds} />}

      {/* Expandable Round Details with bid + hit/miss indicators */}
      <div>
        <button
          type="button"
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
                      <th key={i} className="text-center py-2 px-1.5 font-medium text-muted-foreground">
                        R{i + 1}
                        <div className="text-xs font-normal">{gameState.numRounds - i}c</div>
                      </th>
                    ))}
                    <th className="text-right py-2 px-2 font-medium text-foreground">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {rankedPlayers.map(({ player }) => (
                    <tr key={player.id} className="border-b border-border/50">
                      <td className="py-3 px-2 font-medium text-foreground whitespace-nowrap">{player.name}</td>
                      {Array.from({ length: gameState.numRounds }, (_, i) => {
                        const roundScore = gameState.roundScores[i]?.[player.id]
                        const predicted = gameState.predictions[i]?.[player.id]
                        const succeeded = gameState.outcomes[i]?.[player.id]
                        const hasPlayed = i <= gameState.currentRound && roundScore !== undefined

                        return (
                          <td
                            key={i}
                            className={`text-center py-2.5 px-1.5 ${
                              hasPlayed ? "text-foreground" : "text-muted-foreground/50"
                            }`}
                          >
                            {hasPlayed ? (
                              <div className="leading-tight">
                                <div className="font-medium">{roundScore}</div>
                                {predicted !== undefined && succeeded !== undefined && (
                                  <div
                                    className={`text-[10px] ${
                                      succeeded ? "text-green-600 dark:text-green-400" : "text-red-500 dark:text-red-400"
                                    }`}
                                  >
                                    {predicted}
                                    {succeeded ? "✓" : "✗"}
                                  </div>
                                )}
                              </div>
                            ) : (
                              "-"
                            )}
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

      {/* Actions */}
      {isRoundComplete ? (
        <Button
          onClick={onContinue}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          size="lg"
        >
          Next Round
        </Button>
      ) : (
        <div className="space-y-3">
          <Button onClick={handleCopySummary} variant="outline" className="w-full border-border" size="lg">
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-2 text-green-600" />
                Copied Summary
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-2" />
                Copy Game Summary
              </>
            )}
          </Button>
          <div className="flex flex-col sm:flex-row gap-3">
            {onPlayAgainSamePlayers && (
              <Button
                onClick={onPlayAgainSamePlayers}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Play Again (Same Players)
              </Button>
            )}
            <Button
              onClick={onPlayAgain}
              variant={onPlayAgainSamePlayers ? "outline" : "default"}
              className={
                onPlayAgainSamePlayers
                  ? "flex-1 border-border"
                  : "w-full bg-primary text-primary-foreground hover:bg-primary/90"
              }
              size="lg"
            >
              New Players
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
