import React from 'react'

/**
 * GameScreen
 * 
 * Props:
 *  board       : string[9]  — '' | 'X' | 'O'
 *  mySymbol    : 'X' | 'O'
 *  opponentName: string
 *  myName      : string
 *  isMyTurn    : boolean
 *  onMove      : (index: number) => void
 *  status      : 'playing' | 'won' | 'lost' | 'draw'  (used only to block input)
 */

const LINES = [
  [0,1,2],[3,4,5],[6,7,8], // rows
  [0,3,6],[1,4,7],[2,5,8], // cols
  [0,4,8],[2,4,6],          // diags
]

function getWinLine(board) {
  for (const [a,b,c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return [a,b,c]
  }
  return null
}

const css = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    gap: '24px',
    animation: 'fadeUp 0.3s ease both',
  },
  header: {
    width: '100%',
    maxWidth: '340px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  player: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: 1,
  },
  playerName: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    letterSpacing: '1px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '110px',
  },
  playerSymbol: {
    fontFamily: 'var(--font-display)',
    fontSize: '32px',
    lineHeight: 1,
  },
  turnBadge: {
    fontFamily: 'var(--font-mono)',
    fontSize: '10px',
    letterSpacing: '2px',
    color: 'var(--accent)',
    textTransform: 'uppercase',
    textAlign: 'center',
    padding: '4px 0',
    animation: 'pulse 1.5s ease-in-out infinite',
  },
  vs: {
    fontFamily: 'var(--font-display)',
    fontSize: '18px',
    color: 'var(--muted)',
    letterSpacing: '2px',
    padding: '0 12px',
  },
  boardWrap: {
    position: 'relative',
    width: '300px',
    height: '300px',
  },
  board: {
    width: '300px',
    height: '300px',
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gridTemplateRows: 'repeat(3, 1fr)',
    gap: '1px',
    background: 'var(--border)',
    border: '1px solid var(--border)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  cell: {
    background: 'var(--surface)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'background 0.15s',
    fontSize: '0', // text hidden, SVG used
    position: 'relative',
  },
  statusBar: {
    width: '100%',
    maxWidth: '340px',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '2px',
    padding: '10px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  statusText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  },
}

function XMark({ highlight }) {
  return (
    <svg viewBox="0 0 56 56" width="52" height="52" fill="none">
      <line
        x1="12" y1="12" x2="44" y2="44"
        stroke={highlight ? '#fff' : 'var(--x-color)'}
        strokeWidth="5" strokeLinecap="round"
        style={{ animation: 'fadeUp 0.2s ease both' }}
      />
      <line
        x1="44" y1="12" x2="12" y2="44"
        stroke={highlight ? '#fff' : 'var(--x-color)'}
        strokeWidth="5" strokeLinecap="round"
        style={{ animation: 'fadeUp 0.2s ease both 0.05s' }}
      />
    </svg>
  )
}

function OMark({ highlight }) {
  return (
    <svg viewBox="0 0 56 56" width="52" height="52" fill="none">
      <circle
        cx="28" cy="28" r="16"
        stroke={highlight ? '#fff' : 'var(--o-color)'}
        strokeWidth="5"
        style={{ animation: 'fadeUp 0.2s ease both' }}
      />
    </svg>
  )
}

export default function GameScreen({ board, mySymbol, opponentName, myName, isMyTurn, onMove, status }) {
  const winLine = getWinLine(board)
  const opponentSymbol = mySymbol === 'X' ? 'O' : 'X'

  const canMove = isMyTurn && status === 'playing'

  return (
    <div style={css.page}>
      {/* Players header */}
      <div style={css.header}>
        <div style={css.player}>
          <div style={css.playerName}>{myName} (you)</div>
          <div style={{
            ...css.playerSymbol,
            color: mySymbol === 'X' ? 'var(--x-color)' : 'var(--o-color)',
          }}>
            {mySymbol}
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={css.vs}>VS</div>
          <div style={{
            ...css.turnBadge,
            visibility: status === 'playing' ? 'visible' : 'hidden',
          }}>
            {isMyTurn ? 'your turn' : 'their turn'}
          </div>
        </div>

        <div style={{ ...css.player, alignItems: 'flex-end' }}>
          <div style={{ ...css.playerName, textAlign: 'right' }}>{opponentName}</div>
          <div style={{
            ...css.playerSymbol,
            color: opponentSymbol === 'X' ? 'var(--x-color)' : 'var(--o-color)',
          }}>
            {opponentSymbol}
          </div>
        </div>
      </div>

      {/* Board */}
      <div style={css.boardWrap}>
        <div style={css.board}>
          {board.map((cell, i) => {
            const isWinCell = winLine?.includes(i)
            const isEmpty = cell === ''
            const hoverable = isEmpty && canMove

            return (
              <div
                key={i}
                style={{
                  ...css.cell,
                  cursor: hoverable ? 'pointer' : 'default',
                  background: isWinCell
                    ? 'var(--surface2)'
                    : 'var(--surface)',
                }}
                onClick={() => hoverable && onMove(i)}
                onMouseEnter={e => {
                  if (hoverable) e.currentTarget.style.background = 'var(--surface2)'
                }}
                onMouseLeave={e => {
                  if (!isWinCell) e.currentTarget.style.background = 'var(--surface)'
                }}
              >
                {cell === 'X' && <XMark highlight={isWinCell} />}
                {cell === 'O' && <OMark highlight={isWinCell} />}
              </div>
            )
          })}
        </div>
      </div>

      {/* Status bar */}
      <div style={css.statusBar}>
        <div style={{
          width: '6px', height: '6px', borderRadius: '50%',
          background: status === 'playing'
            ? (isMyTurn ? 'var(--accent)' : 'var(--muted)')
            : status === 'won' ? 'var(--accent)' : status === 'lost' ? 'var(--x-color)' : 'var(--muted)',
          animation: status === 'playing' && isMyTurn ? 'pulse 1s ease-in-out infinite' : 'none',
        }} />
        <span style={{
          ...css.statusText,
          color: status === 'won' ? 'var(--accent)'
               : status === 'lost' ? 'var(--x-color)'
               : 'var(--muted)',
        }}>
          {status === 'playing' && (isMyTurn ? 'make your move' : 'waiting for opponent...')}
          {status === 'won'     && 'you won!'}
          {status === 'lost'    && 'opponent won'}
          {status === 'draw'    && 'draw — no winner'}
        </span>
      </div>
    </div>
  )
}
