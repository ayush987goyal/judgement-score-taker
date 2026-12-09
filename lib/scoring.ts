import type { GameState, Player } from "@/types/game"

export interface PlayerStats {
  accuracy: number
  correctPredictions: number
  totalRounds: number
}

export interface RankedPlayer {
  player: Player
  rank: number
  isTied: boolean
  stats: PlayerStats
}

export function getPlayerStats(gameState: GameState, playerId: number): PlayerStats {
  let correctPredictions = 0
  let totalRounds = 0

  for (let round = 0; round <= gameState.currentRound; round++) {
    if (
      gameState.predictions[round]?.[playerId] !== undefined &&
      gameState.outcomes[round]?.[playerId] !== undefined
    ) {
      totalRounds++
      if (gameState.outcomes[round][playerId]) {
        correctPredictions++
      }
    }
  }

  return {
    accuracy: totalRounds > 0 ? Math.round((correctPredictions / totalRounds) * 100) : 0,
    correctPredictions,
    totalRounds,
  }
}

/**
 * Standard competition ranking (1, 1, 3) with deterministic tie ordering.
 */
export function getRankedPlayers(gameState: GameState): RankedPlayer[] {
  const sorted = [...gameState.players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    const statsA = getPlayerStats(gameState, a.id)
    const statsB = getPlayerStats(gameState, b.id)
    if (statsB.accuracy !== statsA.accuracy) return statsB.accuracy - statsA.accuracy
    return a.id - b.id
  })

  const scoreCounts = new Map<number, number>()
  for (const player of sorted) {
    scoreCounts.set(player.score, (scoreCounts.get(player.score) ?? 0) + 1)
  }

  let currentRank = 1
  return sorted.map((player, index) => {
    if (index > 0 && player.score < sorted[index - 1].score) {
      currentRank = index + 1
    }
    return {
      player,
      rank: currentRank,
      isTied: (scoreCounts.get(player.score) ?? 0) > 1,
      stats: getPlayerStats(gameState, player.id),
    }
  })
}

export function getBestPredictors(rankedPlayers: RankedPlayer[]): RankedPlayer[] {
  if (rankedPlayers.length === 0) return []
  const maxAccuracy = Math.max(...rankedPlayers.map((entry) => entry.stats.accuracy))
  return rankedPlayers.filter((entry) => entry.stats.accuracy === maxAccuracy)
}

export interface PlayerScoreSeries {
  player: Player
  points: number[] // cumulative score after each completed round (index 0 = round 1)
}

export function getCumulativeScoreSeries(gameState: GameState): PlayerScoreSeries[] {
  const completedRounds = gameState.currentRound + 1
  return gameState.players.map((player) => {
    let running = 0
    const points: number[] = []
    for (let round = 0; round < completedRounds; round++) {
      if (gameState.roundScores[round]?.[player.id] !== undefined) {
        running += gameState.roundScores[round][player.id]
        points.push(running)
      }
    }
    return { player, points }
  })
}

export function formatShareSummary(gameState: GameState): string {
  const ranked = getRankedPlayers(gameState)
  const winners = ranked.filter((entry) => entry.rank === 1)
  const bestPredictors = getBestPredictors(ranked)

  const lines: string[] = []
  lines.push(`♠️ Judgement — Final Scores (${gameState.numRounds} rounds)`)
  lines.push("")

  if (winners.length > 1) {
    lines.push(`🤝 Co-Winners: ${winners.map((w) => w.player.name).join(" & ")} (${winners[0].player.score} pts)`)
  } else if (winners.length === 1) {
    lines.push(`🏆 Winner: ${winners[0].player.name} (${winners[0].player.score} pts)`)
  }

  lines.push("")
  for (const entry of ranked) {
    const medal = entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : entry.rank === 3 ? "🥉" : `#${entry.rank}`
    lines.push(
      `${medal} ${entry.player.name}: ${entry.player.score} pts (${entry.stats.correctPredictions}/${entry.stats.totalRounds}, ${entry.stats.accuracy}%)`,
    )
  }

  if (bestPredictors.length > 0 && bestPredictors[0].stats.totalRounds > 0) {
    const names = bestPredictors.map((b) => b.player.name).join(" & ")
    lines.push("")
    lines.push(`🎯 Best Predictor: ${names} (${bestPredictors[0].stats.accuracy}%)`)
  }

  return lines.join("\n")
}
