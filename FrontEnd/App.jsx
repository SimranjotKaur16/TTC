/**
 * App.jsx — Root component / state machine
 *
 * SCREENS (finite state machine):
 *   login → matchmaking → game → results → matchmaking (loop)
 *
 * DATA FLOW:
 *   1. User enters nickname → authenticate() with Nakama
 *   2. openSocket() → connects WebSocket
 *   3. findMatch() → joins matchmaking pool
 *   4. onMatchFound → switch to game screen
 *   5. onGameState (server push) → update board
 *   6. onMove click → sendMove() to server
 *   7. onGameOver (server push) → switch to results
 */

import React, { useState, useCallback, useRef } from 'react'
import { useNakama } from './hooks/useNakama'
import LoginScreen      from './screens/LoginScreen'
import MatchmakingScreen from './screens/MatchmakingScreen'
import GameScreen       from './screens/GameScreen'
import ResultsScreen    from './screens/ResultsScreen'

// Screen IDs
const S = { LOGIN: 'login', MATCHMAKING: 'matchmaking', GAME: 'game', RESULTS: 'results' }

const EMPTY_BOARD = Array(9).fill('')

export default function App() {
  const { authenticate, openSocket, findMatch, sendMove, getLeaderboard, disconnect } = useNakama()

  // ── UI state ──────────────────────────────────────────────────────────────
  const [screen,       setScreen]       = useState(S.LOGIN)
  const [authLoading,  setAuthLoading]  = useState(false)
  const [error,        setError]        = useState(null)

  // ── Player state ──────────────────────────────────────────────────────────
  const [myName,       setMyName]       = useState('')
  const [mySymbol,     setMySymbol]     = useState('X')  // assigned by server
  const [opponentName, setOpponentName] = useState('Opponent')

  // ── Game state ────────────────────────────────────────────────────────────
  const [board,        setBoard]        = useState(EMPTY_BOARD)
  const [isMyTurn,     setIsMyTurn]     = useState(false)
  const [gameStatus,   setGameStatus]   = useState('playing') // playing|won|lost|draw
  const [leaderboard,  setLeaderboard]  = useState([])

  // Cleanup ref so we can cancel matchmaking timeout
  const cancelMatchmakingRef = useRef(null)

  // ── Step 1: Login ─────────────────────────────────────────────────────────
  const handleLogin = useCallback(async (nickname) => {
    setAuthLoading(true)
    setError(null)
    try {
      await authenticate(nickname)
      setMyName(nickname)

      // Open the WebSocket, registering server→client handlers
      await openSocket({
        onGameState: (payload) => {
          /**
           * Server sends this whenever board changes:
           * { board: string[9], currentTurn: 'X'|'O', mySymbol: 'X'|'O' }
           */
          setBoard(payload.board ?? EMPTY_BOARD)
          setIsMyTurn(payload.currentTurn === payload.mySymbol)
          if (payload.opponentName) setOpponentName(payload.opponentName)
          if (payload.mySymbol)     setMySymbol(payload.mySymbol)
        },
        onGameOver: (payload) => {
          /**
           * Server sends this when game ends:
           * { winner: 'X'|'O'|null, board: string[9], mySymbol: 'X'|'O' }
           */
          setBoard(payload.board ?? EMPTY_BOARD)
          if (payload.winner === null)              setGameStatus('draw')
          else if (payload.winner === payload.mySymbol) setGameStatus('won')
          else                                      setGameStatus('lost')
          setScreen(S.RESULTS)

          // Fetch updated leaderboard
          getLeaderboard().then(setLeaderboard).catch(() => {})
        },
        onError: (err) => {
          console.error('[Nakama] Socket error', err)
          setError('Connection lost. Please refresh.')
        },
      })

      setScreen(S.MATCHMAKING)
      startMatchmaking(nickname)
    } catch (e) {
      setError(e.message || 'Failed to connect. Is Nakama running?')
    } finally {
      setAuthLoading(false)
    }
  }, [authenticate, openSocket, getLeaderboard])

  // ── Step 2: Matchmaking ────────────────────────────────────────────────────
  const startMatchmaking = useCallback(async (nickname) => {
    setScreen(S.MATCHMAKING)
    setBoard(EMPTY_BOARD)
    setGameStatus('playing')

    try {
      const cancel = await findMatch({
        onMatchFound: ({ matchId, presences }) => {
          /**
           * presences: array of {user_id, username, ...}
           * We're one of them; the other is the opponent.
           */
          const me = presences.find(p => p.username === (nickname ?? myName))
          const opp = presences.find(p => p.username !== (nickname ?? myName))
          if (opp) setOpponentName(opp.username ?? 'Opponent')

          setScreen(S.GAME)
        },
        onTimeout: () => {
          setError('No opponent found in time. Try again.')
          setScreen(S.LOGIN)
        },
      })
      cancelMatchmakingRef.current = cancel
    } catch (e) {
      setError(e.message || 'Matchmaking failed.')
      setScreen(S.LOGIN)
    }
  }, [findMatch, myName])

  // ── Step 3: Move ──────────────────────────────────────────────────────────
  const handleMove = useCallback((index) => {
    if (!isMyTurn || gameStatus !== 'playing') return
    sendMove(index)
  }, [sendMove, isMyTurn, gameStatus])

  // ── Step 4: Results actions ────────────────────────────────────────────────
  const handlePlayAgain = useCallback(() => {
    startMatchmaking(myName)
  }, [startMatchmaking, myName])

  const handleQuit = useCallback(() => {
    disconnect()
    setScreen(S.LOGIN)
  }, [disconnect])

  const handleCancelMatchmaking = useCallback(() => {
    cancelMatchmakingRef.current?.()
    disconnect()
    setScreen(S.LOGIN)
  }, [disconnect])

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {error && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0,
          background: 'var(--x-color)', color: '#0a0c0f',
          fontFamily: 'var(--font-mono)', fontSize: '12px',
          letterSpacing: '1px', padding: '10px 16px', textAlign: 'center',
          zIndex: 1000,
        }}>
          {error} &nbsp;
          <button
            onClick={() => setError(null)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0a0c0f', fontWeight: 700 }}
          >×</button>
        </div>
      )}

      {screen === S.LOGIN && (
        <LoginScreen onLogin={handleLogin} loading={authLoading} />
      )}

      {screen === S.MATCHMAKING && (
        <MatchmakingScreen nickname={myName} onCancel={handleCancelMatchmaking} />
      )}

      {screen === S.GAME && (
        <GameScreen
          board={board}
          mySymbol={mySymbol}
          myName={myName}
          opponentName={opponentName}
          isMyTurn={isMyTurn}
          onMove={handleMove}
          status={gameStatus}
        />
      )}

      {screen === S.RESULTS && (
        <ResultsScreen
          status={gameStatus}
          myName={myName}
          opponentName={opponentName}
          leaderboard={leaderboard}
          onPlayAgain={handlePlayAgain}
          onQuit={handleQuit}
        />
      )}
    </>
  )
}
