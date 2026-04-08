/**
 * useNakama.js
 * 
 * Centralizes ALL Nakama SDK interactions.
 * 
 * HOW IT WORKS:
 *  - On mount, creates a Nakama Client (HTTP) and a Socket (WebSocket).
 *  - Exposes authenticate(), findMatch(), sendMove(), etc.
 *  - Game state flows back via socket message handlers → onGameState / onMatchPresence callbacks.
 * 
 * ENV VARS (set in .env):
 *   VITE_NAKAMA_HOST     e.g. "your-server.com"
 *   VITE_NAKAMA_PORT     e.g. "7350"
 *   VITE_NAKAMA_USE_SSL  "true" | "false"
 *   VITE_NAKAMA_KEY      e.g. "defaultkey"
 */

import { useRef, useCallback } from 'react'
import { Client } from '@heroiclabs/nakama-js'

const NAKAMA_HOST    = import.meta.env.VITE_NAKAMA_HOST    || 'localhost'
const NAKAMA_PORT    = import.meta.env.VITE_NAKAMA_PORT    || '7350'
const NAKAMA_USE_SSL = import.meta.env.VITE_NAKAMA_USE_SSL === 'true'
const NAKAMA_KEY     = import.meta.env.VITE_NAKAMA_KEY     || 'defaultkey'

// Op-codes must match the backend TypeScript runtime
export const OpCode = {
  GAME_STATE:  1,  // server → clients: full board state
  MOVE:        2,  // client → server: {position: 0-8}
  GAME_OVER:   3,  // server → clients: {winner, board}
  READY:       4,  // client → server: player is ready
}

export function useNakama() {
  const clientRef  = useRef(null)
  const sessionRef = useRef(null)
  const socketRef  = useRef(null)
  const matchIdRef = useRef(null)

  // ─── Initialise client ────────────────────────────────────────────────────
  const getClient = useCallback(() => {
    if (!clientRef.current) {
      clientRef.current = new Client(NAKAMA_KEY, NAKAMA_HOST, NAKAMA_PORT, NAKAMA_USE_SSL)
    }
    return clientRef.current
  }, [])

  // ─── Auth: device-based anonymous login (no password needed) ─────────────
  //  Nakama gives every device a persistent ID so the same player keeps their
  //  stats across sessions without a signup flow.
  const authenticate = useCallback(async (nickname) => {
    const client = getClient()

    // Retrieve or create a stable device ID in localStorage
    let deviceId = localStorage.getItem('nakama_device_id')
    if (!deviceId) {
      deviceId = crypto.randomUUID()
      localStorage.setItem('nakama_device_id', deviceId)
    }

    const session = await client.authenticateDevice(deviceId, true, nickname)
    sessionRef.current = session

    // Update display name on the account
    await client.updateAccount(session, { displayName: nickname })

    return session
  }, [getClient])

  // ─── Open WebSocket ───────────────────────────────────────────────────────
  //  The socket is used for real-time match communication.
  //  All server→client game events arrive as socket messages.
  const openSocket = useCallback(async ({ onGameState, onGameOver, onPresence, onError }) => {
    const client  = getClient()
    const session = sessionRef.current
    if (!session) throw new Error('Not authenticated')

    const socket = client.createSocket(NAKAMA_USE_SSL)
    socketRef.current = socket

    socket.onmatchdata = (matchData) => {
      const payload = JSON.parse(new TextDecoder().decode(matchData.data))
      if (matchData.op_code === OpCode.GAME_STATE) onGameState?.(payload)
      if (matchData.op_code === OpCode.GAME_OVER)  onGameOver?.(payload)
    }

    socket.onmatchpresence = (presence) => onPresence?.(presence)
    socket.onerror         = (err)      => onError?.(err)
    socket.ondisconnect    = ()         => console.warn('[Nakama] Socket disconnected')

    await socket.connect(session, true)
    return socket
  }, [getClient])

  // ─── Matchmaking ──────────────────────────────────────────────────────────
  //  We add the player to the matchmaker pool (min/max 2 players).
  //  Nakama pairs them automatically and fires onmatchmakermatched.
  const findMatch = useCallback(async ({ onMatchFound, onTimeout }) => {
    const socket = socketRef.current
    if (!socket) throw new Error('Socket not open')

    socket.onmatchmakermatched = async (matched) => {
      // Join the match the matchmaker found
      const match = await socket.joinMatch(matched.match_id ?? matched.token)
      matchIdRef.current = match.match_id
      onMatchFound?.({ matchId: match.match_id, presences: match.presences })
    }

    // Add to matchmaking pool: need exactly 2 players
    await socket.addMatchmaker('*', 2, 2)

    // Timeout safety — cancel if no match in 30s
    const timer = setTimeout(() => {
      socket.removeMatchmaker()
      onTimeout?.()
    }, 30_000)

    return () => clearTimeout(timer)
  }, [])

  // ─── Send a move ──────────────────────────────────────────────────────────
  //  position: 0-8 (row-major index of the 3×3 grid)
  const sendMove = useCallback(async (position) => {
    const socket  = socketRef.current
    const matchId = matchIdRef.current
    if (!socket || !matchId) return

    const data = new TextEncoder().encode(JSON.stringify({ position }))
    await socket.sendMatchState(matchId, OpCode.MOVE, data)
  }, [])

  // ─── Leaderboard ──────────────────────────────────────────────────────────
  const getLeaderboard = useCallback(async () => {
    const client  = getClient()
    const session = sessionRef.current
    if (!session) return []

    const result = await client.listLeaderboardRecords(session, 'tictactoe_wins', [], 10)
    return result.records ?? []
  }, [getClient])

  // ─── Cleanup ──────────────────────────────────────────────────────────────
  const disconnect = useCallback(() => {
    socketRef.current?.disconnect()
    socketRef.current  = null
    matchIdRef.current = null
  }, [])

  return { authenticate, openSocket, findMatch, sendMove, getLeaderboard, disconnect }
}
