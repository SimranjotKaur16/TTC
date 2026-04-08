import React, { useEffect, useState } from 'react'

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    gap: '32px',
    animation: 'fadeUp 0.3s ease both',
  },
  ring: {
    width: '80px',
    height: '80px',
    border: '2px solid var(--border)',
    borderTopColor: 'var(--accent)',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '28px',
    letterSpacing: '4px',
    color: 'var(--text)',
    textAlign: 'center',
  },
  sub: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    color: 'var(--muted)',
    letterSpacing: '1px',
    textAlign: 'center',
    marginTop: '-16px',
  },
  timer: {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    color: 'var(--accent)',
    letterSpacing: '2px',
  },
  cancelBtn: {
    background: 'transparent',
    border: '1px solid var(--border)',
    color: 'var(--muted)',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    letterSpacing: '2px',
    padding: '10px 24px',
    borderRadius: '2px',
    textTransform: 'uppercase',
    transition: 'border-color 0.2s, color 0.2s',
  },
  dots: {
    display: 'flex',
    gap: '6px',
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'var(--accent)',
  },
}

export default function MatchmakingScreen({ nickname, onCancel }) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [])

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`

  return (
    <div style={styles.container}>
      <div style={{ position: 'relative', width: 80, height: 80 }}>
        <div style={styles.ring} />
        {/* Inner O symbol */}
        <svg
          viewBox="0 0 40 40"
          style={{ position: 'absolute', inset: '20px', width: 40, height: 40 }}
          fill="none"
        >
          <circle cx="20" cy="20" r="12" stroke="var(--o-color)" strokeWidth="4"/>
        </svg>
      </div>

      <div>
        <div style={styles.title}>FINDING OPPONENT</div>
        <div style={styles.sub}>for {nickname}</div>
      </div>

      <div style={styles.dots}>
        {[0, 1, 2].map(i => (
          <div
            key={i}
            style={{
              ...styles.dot,
              animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>

      <div style={styles.timer}>{fmt(elapsed)}</div>

      <button
        style={styles.cancelBtn}
        onClick={onCancel}
        onMouseEnter={e => {
          e.target.style.borderColor = 'var(--x-color)'
          e.target.style.color = 'var(--x-color)'
        }}
        onMouseLeave={e => {
          e.target.style.borderColor = 'var(--border)'
          e.target.style.color = 'var(--muted)'
        }}
      >
        Cancel
      </button>
    </div>
  )
}
