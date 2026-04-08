import React, { useState } from 'react'

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    position: 'relative',
    overflow: 'hidden',
  },
  grid: {
    position: 'absolute',
    inset: 0,
    backgroundImage: `
      linear-gradient(rgba(0,232,198,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,232,198,0.04) 1px, transparent 1px)
    `,
    backgroundSize: '48px 48px',
    maskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, black 40%, transparent 100%)',
  },
  card: {
    position: 'relative',
    width: '100%',
    maxWidth: '380px',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '2px',
    padding: '40px 36px',
    animation: 'fadeUp 0.4s ease both',
  },
  logo: {
    fontFamily: 'var(--font-display)',
    fontSize: '52px',
    letterSpacing: '6px',
    color: 'var(--accent)',
    marginBottom: '4px',
    lineHeight: 1,
  },
  subtitle: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    letterSpacing: '3px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    marginBottom: '40px',
  },
  label: {
    fontFamily: 'var(--font-mono)',
    fontSize: '10px',
    letterSpacing: '2px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    display: 'block',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderRadius: '2px',
    padding: '12px 14px',
    color: 'var(--text)',
    fontSize: '15px',
    letterSpacing: '0.5px',
    marginBottom: '24px',
    transition: 'border-color 0.2s',
  },
  btn: {
    width: '100%',
    background: 'var(--accent)',
    color: '#0a0c0f',
    fontFamily: 'var(--font-display)',
    fontSize: '18px',
    letterSpacing: '3px',
    padding: '14px',
    borderRadius: '2px',
    transition: 'opacity 0.15s, transform 0.1s',
  },
  hint: {
    fontFamily: 'var(--font-mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    marginTop: '20px',
    textAlign: 'center',
    letterSpacing: '0.5px',
  },
  cross: {
    position: 'absolute',
    top: '20px',
    right: '20px',
    width: '60px',
    height: '60px',
    opacity: 0.06,
  },
}

export default function LoginScreen({ onLogin, loading }) {
  const [nickname, setNickname] = useState('')
  const [focused, setFocused] = useState(false)

  const handleSubmit = () => {
    const name = nickname.trim()
    if (name.length < 2) return
    onLogin(name)
  }

  return (
    <div style={styles.container}>
      <div style={styles.grid} />

      <div style={styles.card}>
        {/* Decorative X */}
        <svg style={styles.cross} viewBox="0 0 60 60" fill="none">
          <line x1="0" y1="0" x2="60" y2="60" stroke="var(--x-color)" strokeWidth="8" strokeLinecap="round"/>
          <line x1="60" y1="0" x2="0" y2="60" stroke="var(--x-color)" strokeWidth="8" strokeLinecap="round"/>
        </svg>

        <div style={styles.logo}>TTT</div>
        <div style={styles.subtitle}>Multiplayer — LILA</div>

        <label style={styles.label}>Your callsign</label>
        <input
          style={{
            ...styles.input,
            borderColor: focused ? 'var(--accent)' : 'var(--border)',
          }}
          placeholder="enter nickname..."
          maxLength={20}
          value={nickname}
          onChange={e => setNickname(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          autoFocus
        />

        <button
          style={{
            ...styles.btn,
            opacity: nickname.trim().length < 2 || loading ? 0.4 : 1,
          }}
          onClick={handleSubmit}
          disabled={nickname.trim().length < 2 || loading}
        >
          {loading ? 'CONNECTING...' : 'ENTER ARENA'}
        </button>

        <p style={styles.hint}>
          No account needed · persisted via device ID
        </p>
      </div>
    </div>
  )
}
