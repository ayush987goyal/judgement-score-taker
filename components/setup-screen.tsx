"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spade as Spades } from "lucide-react"
import type { Player } from "@/types/game"

interface SetupScreenProps {
  onSetupComplete: (players: Player[]) => void
}

export default function SetupScreen({ onSetupComplete }: SetupScreenProps) {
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

  const handlePlayerCountSubmit = () => {
    if (playerCount && playerCount > 1) {
      setPlayers(Array(playerCount).fill(""))
      setShowNameInput(true)
    }
  }

  const handlePlayerNameChange = (index: number, name: string) => {
    const newPlayers = [...players]
    newPlayers[index] = name
    setPlayers(newPlayers)
  }

  const handlePlayerCountKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && playerCount && playerCount > 1) {
      e.preventDefault()
      handlePlayerCountSubmit()
    }
  }

  const handlePlayerNameKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter") {
      e.preventDefault()
      const nextIndex = index + 1
      
      if (nextIndex < players.length) {
        // Move to next input
        playerInputRefs.current[nextIndex]?.focus()
      } else if (isPlayersValid) {
        // All inputs filled, submit the form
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

  const isPlayersValid = players.length > 0 && players.every((name) => name.trim())

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 sm:p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Spades className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Judgement</h1>
          </div>
          <p className="text-muted-foreground text-sm">Card game score tracker</p>
        </div>

        {!showNameInput ? (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-3">Number of Players</label>
              <Input
                type="number"
                min="2"
                value={playerCount}
                onChange={(e) => setPlayerCount(e.target.value ? Number(e.target.value) : "")}
                onKeyDown={handlePlayerCountKeyDown}
                placeholder="2+ players"
                className="w-full bg-input text-foreground border-border text-lg"
                autoFocus
              />
            </div>
            <Button
              onClick={handlePlayerCountSubmit}
              disabled={!playerCount || playerCount < 2}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Continue
            </Button>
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
                    enterKeyHint="next"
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
