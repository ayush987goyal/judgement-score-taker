import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  type ActiveJudgementSession,
  type GamePhase,
  type GameState,
} from "@/types/game"

const ACTIVE_SESSION_KEY = "judgement_active_session_v1"
const RECENT_ROSTERS_KEY = "judgement_recent_rosters_v1"
const SESSION_TTL_MS = 24 * 60 * 60 * 1000 // Expire abandoned sessions after 24 hours
const MAX_RECENT_ROSTERS = 5

const VALID_PHASES = new Set<GamePhase>(["prediction", "outcome", "round-scores", "final-scores"])

function isValidNumberRecord(raw: unknown): raw is Record<number, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false
  return Object.values(raw).every((val) => typeof val === "number" && Number.isFinite(val))
}

function isValidBooleanRecord(raw: unknown): raw is Record<number, boolean> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false
  return Object.values(raw).every((val) => typeof val === "boolean")
}

function isValidNestedNumberRecord(raw: unknown): raw is Record<number, Record<number, number>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false
  return Object.values(raw).every((entry) => isValidNumberRecord(entry))
}

function isValidNestedBooleanRecord(raw: unknown): raw is Record<number, Record<number, boolean>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false
  return Object.values(raw).every((entry) => isValidBooleanRecord(entry))
}

function isValidGameState(raw: unknown): raw is GameState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false
  const g = raw as Partial<GameState>
  if (!Array.isArray(g.players) || g.players.length < MIN_PLAYERS || g.players.length > MAX_PLAYERS) {
    return false
  }
  const playersValid = g.players.every(
    (p) =>
      p &&
      typeof p === "object" &&
      typeof p.id === "number" &&
      typeof p.name === "string" &&
      p.name.trim().length > 0 &&
      typeof p.score === "number" &&
      Number.isFinite(p.score),
  )
  if (!playersValid) return false
  if (typeof g.numRounds !== "number" || g.numRounds < 1) return false
  if (typeof g.currentRound !== "number" || g.currentRound < 0 || g.currentRound >= g.numRounds) return false
  if (
    typeof g.currentPlayerIndex !== "number" ||
    g.currentPlayerIndex < 0 ||
    g.currentPlayerIndex >= g.players.length
  ) {
    return false
  }
  if (!isValidNestedNumberRecord(g.predictions)) return false
  if (!isValidNestedBooleanRecord(g.outcomes)) return false
  if (!isValidNestedNumberRecord(g.roundScores)) return false
  return true
}

function isValidSession(raw: unknown): raw is ActiveJudgementSession {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false
  const s = raw as Partial<ActiveJudgementSession>
  if (s.version !== 1) return false
  if (typeof s.savedAt !== "number" || Date.now() - s.savedAt > SESSION_TTL_MS) return false
  if (typeof s.phase !== "string" || !VALID_PHASES.has(s.phase as GamePhase)) return false
  if (!isValidGameState(s.gameState)) return false
  if (!isValidBooleanRecord(s.draftOutcomes)) return false
  return true
}

export function getActiveSession(): ActiveJudgementSession | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!isValidSession(parsed)) {
      localStorage.removeItem(ACTIVE_SESSION_KEY)
      return null
    }
    return parsed
  } catch {
    try {
      localStorage.removeItem(ACTIVE_SESSION_KEY)
    } catch {
      // Ignore storage errors
    }
    return null
  }
}

export function saveActiveSession(session: Omit<ActiveJudgementSession, "version" | "savedAt">): void {
  if (typeof window === "undefined") return
  try {
    const payload: ActiveJudgementSession = {
      ...session,
      version: 1,
      savedAt: Date.now(),
    }
    localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage quota / private-browsing errors
  }
}

export function clearActiveSession(): void {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem(ACTIVE_SESSION_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function getRecentRosters(): string[][] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(RECENT_ROSTERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (roster): roster is string[] =>
          Array.isArray(roster) &&
          roster.length >= MIN_PLAYERS &&
          roster.length <= MAX_PLAYERS &&
          roster.every((name) => typeof name === "string" && name.trim().length > 0),
      )
      .slice(0, MAX_RECENT_ROSTERS)
  } catch {
    return []
  }
}

export function saveRecentRoster(names: string[]): void {
  if (typeof window === "undefined") return
  const cleaned = names.map((n) => n.trim()).filter(Boolean)
  if (cleaned.length < MIN_PLAYERS || cleaned.length > MAX_PLAYERS) return

  try {
    const existing = getRecentRosters()
    const key = cleaned.map((n) => n.toLowerCase()).join("|")
    const deduped = existing.filter((roster) => roster.map((n) => n.toLowerCase()).join("|") !== key)
    const updated = [cleaned, ...deduped].slice(0, MAX_RECENT_ROSTERS)
    localStorage.setItem(RECENT_ROSTERS_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage quota / private-browsing errors
  }
}

export function removeRecentRoster(index: number): string[][] {
  if (typeof window === "undefined") return []
  try {
    const existing = getRecentRosters()
    const updated = existing.filter((_, i) => i !== index)
    localStorage.setItem(RECENT_ROSTERS_KEY, JSON.stringify(updated))
    return updated
  } catch {
    return []
  }
}
