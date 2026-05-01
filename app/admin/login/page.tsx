'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      if (res.ok) {
        router.push('/admin')
        router.refresh()
      } else {
        const data = await res.json()
        setError(data.error || 'Identifiants incorrects')
      }
    } catch {
      setError('Erreur réseau')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
    }}>
      <Link href="/" style={{
        fontFamily: 'Syne, sans-serif',
        fontWeight: 800,
        fontSize: '1.1rem',
        background: 'linear-gradient(135deg,#a78bfa,#22d3ee)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        textDecoration: 'none',
        marginBottom: '2.5rem',
        display: 'block',
      }}>
        AYMANE AMRI
      </Link>

      <div style={{
        width: '100%',
        maxWidth: '380px',
        background: 'var(--bg2)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '20px',
        padding: '2.5rem',
      }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.3rem', color: 'var(--off)', marginBottom: '0.4rem' }}>
            Accès Admin
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
            Connecte-toi pour gérer ton portfolio.
          </div>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Nom d&apos;utilisateur</label>
            <input
              className="form-input"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="admin"
              autoComplete="username"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div style={{
              fontSize: '0.75rem',
              color: '#f87171',
              background: 'rgba(248,113,113,0.1)',
              border: '1px solid rgba(248,113,113,0.2)',
              borderRadius: '8px',
              padding: '0.6rem 0.8rem',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-acid"
            disabled={loading}
            style={{ marginTop: '0.5rem' }}
          >
            {loading ? 'Connexion...' : 'Se connecter →'}
          </button>
        </form>
      </div>

      <Link href="/" style={{ marginTop: '1.5rem', fontSize: '0.7rem', color: 'var(--muted)', textDecoration: 'none' }}>
        ← Retour au portfolio
      </Link>
    </div>
  )
}
