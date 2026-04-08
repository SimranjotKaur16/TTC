import React, { useEffect, useState } from 'react'

const css = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    gap: '28px',
    animation: 'fadeUp 0.35s ease both',
  },
  resultBox: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },
  icon: {
    width: '72px',
    height: '72px',
    marginBottom: '8px',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '48px',
    letterSpacing: '6px',
    lineHeight: 1,
  },
  pts: {
    fontFamily: 'var(--font-mono)',
    fontSize: '14px',
    letterSpacing: '2px',
  },
  card: {
    width: '100%',
    maxWidth: '340px',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  cardHeader: {
    padding: '10px 16px',
    borderBottom: '1px solid var(--border)',
    fontFamily: 'var(--font-mono)',
    fontSize: '10px',
    letterSpacing: '2px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    display: 'flex',
    gap: '12px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 16px',
    borderBottom: '1px solid var(--border)',
    gap: '10px',
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
  },
  rank: {
    width: '20px',
    color: 'var(--muted)',
    fontSize: '11px',
    flexShrink: 0,
  },
  name: {
    flex: 1,
    color: 'var(--text)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  score: {
    color: 'var(--accent)',
    fontWeight: 500,
  },
  actions: {
    display: 'flex',
    gap: '10px',
    width: '100%',
    maxWidth: '340px',
  },
  btnPrimary: {
    flex: 1,
    background: 'var(--accent)',
    color: '#0a0c0f',
    fontFamily: 'var(--font-display)',
    fontSize: '16px',
    letterSpacing: '3px',
    padding: '14px',
    borderRadius: '2px',
    transition: 'opacity 0.15s',
  },
  btnSecondary: {
    background: 'transparent',
    border: '1px solid var(--border)',
    color: 'var(--muted)',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    letterSpacing: '1.5px',
    padding: '14px 20px',
    borderRadius: '2px',
    textTransform: 'uppercase',
  },
}

export default function ResultsScreen({ status, myName, opponentName, leaderboard, onPlayAgain, onQuit }) {
  const isWin  = status === 'won'
  const isDraw = status === 'draw'

  return (
    <div style={css.page}>
      {/* Result */}
      <div style={css.resultBox}>
        <svg style={css.icon} viewBox="0 0 72 72" fill="none">
          {isWin ? (
            // Trophy cup
            <>
              <circle cx="36" cy="36" r="35" stroke="var(--accent)" strokeWidth="1" opacity="0.2"/>
              <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle"
                fontFamily="var(--font-display)" fontSize="36" fill="var(--accent)">
                🏆
              </text>
            </>
          ) : isDraw ? (
            <>
              <circle cx="36" cy="36" r="35" stroke="var(--muted)" strokeWidth="1" opacity="0.2"/>
              <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle" fontSize="32">🤝</text>
            </>
          ) : (
            <>
              <circle cx="36" cy="36" r="35" stroke="var(--x-color)" strokeWidth="1" opacity="0.2"/>
              <line x1="20" y1="20" x2="52" y2="52" stroke="var(--x-color)" strokeWidth="5" strokeLinecap="round"/>
              <line x1="52" y1="20" x2="20" y2="52" stroke="var(--x-color)" strokeWidth="5" strokeLinecap="round"/>
            </>
          )}
        </svg>

        <div style={{
          ...css.title,
          color: isWin ? 'var(--accent)' : isDraw ? 'var(--muted)' : 'var(--x-color)',
        }}>
          {isWin ? 'WINNER' : isDraw ? 'DRAW' : 'DEFEAT'}
        </div>

        <div style={{
          ...css.pts,
          color: isWin ? 'var(--accent)' : 'var(--muted)',
        }}>
          {isWin ? '+200 pts' : isDraw ? '+50 pts' : '+0 pts'}
        </div>
      </div>

      {/* Leaderboard */}
      <div style={css.card}>
        <div style={css.cardHeader}>
          <span style={{ flex: 1 }}>🏅 leaderboard</span>
          <span>W/L</span>
          <span>Score</span>
        </div>

        {leaderboard.length === 0 ? (
          <div style={{ ...css.row, justifyContent: 'center', color: 'var(--muted)', fontSize: '11px' }}>
            loading...
          </div>
        ) : (
          leaderboard.slice(0, 5).map((rec, i) => (
            <div
              key={rec.owner_id || i}
              style={{
                ...css.row,
                background: rec.username === myName ? 'rgba(0,232,198,0.04)' : 'transparent',
              }}
            >
              <span style={css.rank}>
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}.`}
              </span>
              <span style={css.name}>
                {rec.username || rec.owner_id?.slice(0,8)}
                {rec.username === myName ? ' (you)' : ''}
              </span>
              <span style={css.score}>{rec.score ?? rec.subscore ?? 0}</span>
            </div>
          ))
        )}
      </div>

      {/* Actions */}
      <div style={css.actions}>
        <button style={css.btnSecondary} onClick={onQuit}>Quit</button>
        <button style={css.btnPrimary} onClick={onPlayAgain}>PLAY AGAIN</button>
      </div>
    </div>
  )
}
