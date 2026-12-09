"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Spade as Spades, Play, X, Users } from "lucide-react"
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  type ActiveJudgementSession,
  type GamePhase,
  type Player,
} from "@/types/game"

interface SetupScreenProps {
  onSetupComplete: (players: Player[]) => void
  savedSession?: ActiveJudgementSession | null
  onResumeSession?: () => void
  onDiscardSession?: () => void
  recentRosters?: string[][]
  onRemoveRoster?: (index: number) => void
}

const PHASE_LABELS: Record<GamePhase, string> = {
  prediction: "Bidding",
  outcome: "Recording outcomes",
  "round-scores": "Round recap",
  "final-scores": "Final scores",
}

export default function SetupScreen({
  onSetupComplete,
  savedSession,
  onResumeSession,
  onDiscardSession,
  recentRosters = [],
  onRemoveRoster,
}: SetupScreenProps) {
  const [playerCount, setPlayerCount] = useState<number | "">("")
  const [players, setPlayers] = useState<string[]>([])
  const [showNameInput, setShowNameInput] = useState(false)
  const playerInputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Focus first input when name input screen shows
  useEffect(() => {
    if (showNameInput && playerInputRefs.current[0]) {
      playerInputRefs.current[0]?.focus()
    }
  }, [showNameInput])

  const isValidPlayerCount =
    typeof playerCount === "number" &&
    Number.isInteger(playerCount) &&
    playerCount >= MIN_PLAYERS &&
    playerCount <= MAX_PLAYERS

  const handlePlayerCountChange = (value: string) => {
    if (value === "") {
      setPlayerCount("")
      return
    }
    const parsed = Number.parseInt(value, 10)
    if (Number.isNaN(parsed)) return
    setPlayerCount(Math.min(MAX_PLAYERS, Math.max(0, parsed)))
  }

  const handlePlayerCountSubmit = () => {
    if (isValidPlayerCount) {
      setPlayers(Array(playerCount).fill(""))
      setShowNameInput(true)
    }
  }

  const handleSelectRecentRoster = (roster: string[]) => {
    setPlayerCount(roster.length)
    setPlayers([...roster])
    setShowNameInput(true)
  }

  const handlePlayerNameChange = (index: number, name: string) => {
    const newPlayers = [...players]
    newPlayers[index] = name
    setPlayers(newPlayers)
  }

  const handlePlayerCountKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && isValidPlayerCount) {
      e.preventDefault()
      handlePlayerCountSubmit()
    }
  }

  const handlePlayerNameKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter") {
      e.preventDefault()
      const nextIndex = index + 1

      if (nextIndex < players.length) {
        playerInputRefs.current[nextIndex]?.focus()
      } else if (isPlayersValid) {
        handleStartGame()
      }
    }
  }

  const handleStartGame = () => {
    if (players.every((name) => name.trim())) {
      onSetupComplete(
        players.map((name, i) => ({
          id: i,
          name: name.trim(),
          score: 0,
        })),
      )
    }
  }

  const isPlayersValid = players.length >= MIN_PLAYERS && players.every((name) => name.trim())

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Spades className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Judgement</h1>
          </div>
          <p className="text-muted-foreground text-sm">Card game score tracker</p>
        </div>

        {savedSession && onResumeSession && onDiscardSession && (
          <Card className="p-4 border border-primary/30 bg-primary/5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">Game in progress</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Round {savedSession.gameState.currentRound + 1} of {savedSession.gameState.numRounds} ·{" "}
                  {PHASE_LABELS[savedSession.phase]}
                </p>
                <p className="text-xs text-muted-foreground mt-1 truncate">
                  {savedSession.gameState.players.map((p) => p.name).join(", ")}
                </p>
              </div>
              <button
                type="button"
                onClick={onDiscardSession}
                className="p-1 text-muted-foreground hover:text-foreground transition rounded"
                aria-label="Discard saved game"
                title="Discard saved game"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-2 mt-3">
              <Button
                onClick={onResumeSession}
                size="sm"
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Play className="w-3.5 h-3.5 mr-1.5" />
                Resume Game
              </Button>
              <Button onClick={onDiscardSession} size="sm" variant="outline" className="border-border">
                Discard
              </Button>
            </div>
          </Card>
        )}

        {!showNameInput ? (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-3">Number of Players</label>
              <Input
                type="number"
                min={MIN_PLAYERS}
                max={MAX_PLAYERS}
                value={playerCount}
                onChange={(e) => handlePlayerCountChange(e.target.value)}
                onKeyDown={handlePlayerCountKeyDown}
                placeholder={`${MIN_PLAYERS}–${MAX_PLAYERS} players`}
                className="w-full bg-input text-foreground border-border text-lg"
                autoFocus
              />
              {isValidPlayerCount ? (
                <p className="text-xs text-muted-foreground mt-2">
                  {playerCount} players · {Math.floor(52 / playerCount)} rounds ({Math.floor(52 / playerCount)} → 1
                  card)
                </p>
              ) : playerCount !== "" ? (
                <p className="text-xs text-destructive mt-2">
                  Enter between {MIN_PLAYERS} and {MAX_PLAYERS} players.
                </p>
              ) : null}
            </div>
            <Button
              onClick={handlePlayerCountSubmit}
              disabled={!isValidPlayerCount}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Continue
            </Button>

            {recentRosters.length > 0 && (
              <div className="pt-2 border-t border-border">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mb-2.5">
                  <Users className="w-3.5 h-3.5" />
                  Recent groups
                </p>
                <div className="space-y-2">
                  {recentRosters.map((roster, idx) => (
                    <div
                      key={`${roster.join("-")}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/20 px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectRecentRoster(roster)}
                        className="flex-1 text-left min-w-0"
                      >
                        <p className="text-sm font-medium text-foreground truncate">{roster.join(", ")}</p>
                        <p className="text-xs text-muted-foreground">
                          {roster.length} players · {Math.floor(52 / roster.length)} rounds
                        </p>
                      </button>
                      {onRemoveRoster && (
                        <button
                          type="button"
                          onClick={() => onRemoveRoster(idx)}
                          className="p-1 text-muted-foreground hover:text-foreground transition rounded shrink-0"
                          aria-label={`Remove ${roster.join(", ")}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Player Names</h2>
            <div className="space-y-3">
              {players.map((name, index) => (
                <div key={index}>
                  <label className="block text-sm text-muted-foreground mb-1">Player {index + 1}</label>
                  <Input
                    ref={(el) => {
                      playerInputRefs.current[index] = el
                    }}
                    type="text"
                    value={name}
                    onChange={(e) => handlePlayerNameChange(index, e.target.value)}
                    onKeyDown={(e) => handlePlayerNameKeyDown(e, index)}
                    placeholder={`Player ${index + 1}`}
                    className="w-full bg-input text-foreground border-border text-base"
                    enterKeyHint={index === players.length - 1 ? "done" : "next"}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <Button
                onClick={() => {
                  setShowNameInput(false)
                  setPlayerCount("")
                  setPlayers([])
                }}
                variant="outline"
                className="flex-1 border-border"
              >
                Back
              </Button>
              <Button
                onClick={handleStartGame}
                disabled={!isPlayersValid}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Start Game
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
