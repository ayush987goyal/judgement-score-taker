"use client"

import { useState, useEffect, useCallback } from "react"
import SetupScreen from "@/components/setup-screen"
import GameScreen from "@/components/game-screen"
import {
  clearActiveSession,
  getActiveSession,
  getRecentRosters,
  removeRecentRoster,
  saveActiveSession,
  saveRecentRoster,
} from "@/lib/storage"
import type { ActiveJudgementSession, GamePhase, GameState, Player } from "@/types/game"

function createInitialGameState(players: Player[]): GameState {
  const numRounds = Math.floor(52 / players.length)
  return {
    players: players.map((p, i) => ({ ...p, id: i, score: 0 })),
    numRounds,
    currentRound: 0,
    currentPlayerIndex: 0,
    predictions: {},
    outcomes: {},
    roundScores: {},
  }
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [phase, setPhase] = useState<GamePhase>("prediction")
  const [draftOutcomes, setDraftOutcomes] = useState<Record<number, boolean>>({})
  const [savedSession, setSavedSession] = useState<ActiveJudgementSession | null>(null)
  const [recentRosters, setRecentRosters] = useState<string[][]>([])

  useEffect(() => {
    setSavedSession(getActiveSession())
    setRecentRosters(getRecentRosters())
  }, [])

  const persistSession = useCallback(
    (nextGameState: GameState, nextPhase: GamePhase, nextDraftOutcomes: Record<number, boolean>) => {
      saveActiveSession({
        gameState: nextGameState,
        phase: nextPhase,
        draftOutcomes: nextDraftOutcomes,
      })
    },
    [],
  )

  const handleGameSetup = (players: Player[]) => {
    const initial = createInitialGameState(players)
    saveRecentRoster(players.map((p) => p.name))
    setRecentRosters(getRecentRosters())
    setSavedSession(null)
    setGameState(initial)
    setPhase("prediction")
    setDraftOutcomes({})
    persistSession(initial, "prediction", {})
  }

  const handleResumeSession = () => {
    if (!savedSession) return
    setGameState(savedSession.gameState)
    setPhase(savedSession.phase)
    setDraftOutcomes(savedSession.draftOutcomes)
    setSavedSession(null)
  }

  const handleDiscardSession = () => {
    clearActiveSession()
    setSavedSession(null)
  }

  const handleRemoveRoster = (index: number) => {
    setRecentRosters(removeRecentRoster(index))
  }

  const handleSessionChange = useCallback(
    (nextGameState: GameState, nextPhase: GamePhase, nextDraftOutcomes: Record<number, boolean>) => {
      setGameState(nextGameState)
      setPhase(nextPhase)
      setDraftOutcomes(nextDraftOutcomes)
      persistSession(nextGameState, nextPhase, nextDraftOutcomes)
    },
    [persistSession],
  )

  const handleGameReset = () => {
    clearActiveSession()
    setSavedSession(null)
    setGameState(null)
    setPhase("prediction")
    setDraftOutcomes({})
  }

  const handlePlayAgainSamePlayers = () => {
    if (!gameState) return
    const next = createInitialGameState(gameState.players)
    setGameState(next)
    setPhase("prediction")
    setDraftOutcomes({})
    persistSession(next, "prediction", {})
  }

  if (!gameState) {
    return (
      <SetupScreen
        onSetupComplete={handleGameSetup}
        savedSession={savedSession}
        onResumeSession={handleResumeSession}
        onDiscardSession={handleDiscardSession}
        recentRosters={recentRosters}
        onRemoveRoster={handleRemoveRoster}
      />
    )
  }

  return (
    <GameScreen
      gameState={gameState}
      phase={phase}
      draftOutcomes={draftOutcomes}
      onSessionChange={handleSessionChange}
      onReset={handleGameReset}
      onPlayAgainSamePlayers={handlePlayAgainSamePlayers}
    />
  )
}
