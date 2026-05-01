'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })

    const data = await res.json()

    if (res.ok) {
      router.push('/admin')
      router.refresh()
    } else {
      setError(data.error || 'Identifiants incorrects')
    }
    setLoading(false)
  }

  return (
    <div style={{minHeight:'100vh',background:'#04040a',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontFamily:'Inter,sans-serif',padding:'1.5rem',boxSizing:'border-box'}}>
      <div style={{marginBottom:'2rem',fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.1rem',background:'linear-gradient(135deg,#a78bfa,#22d3ee)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>
        AYMANE AMRI
      </div>
      <div style={{background:'#0e0e1a',border:'1px solid rgba(255,255,255,0.07)',borderRadius:24,padding:'clamp(1.5rem,5vw,2.5rem)',width:'100%',maxWidth:420,boxSizing:'border-box'}}>
        <h1 style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'1.6rem',color:'#ededf5',marginBottom:'0.5rem'}}>Accès Admin</h1>
        <p style={{color:'#5a5a78',fontSize:'0.85rem',marginBottom:'2rem'}}>Connecte-toi pour gérer ton portfolio.</p>
        <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:'1rem'}}>
          <div>
            <label style={{fontSize:'0.6rem',letterSpacing:'0.12em',textTransform:'uppercase',color:'#5a5a78',display:'block',marginBottom:'0.5rem'}}>Nom d'utilisateur</label>
            <input
              value={username}
              onChange={e=>setUsername(e.target.value)}
              placeholder="admin"
              required
              style={{width:'100%',background:'#13131f',border:'1px solid rgba(255,255,255,0.07)',color:'#ededf5',padding:'0.75rem 1rem',borderRadius:12,fontSize:'0.9rem',outline:'none',fontFamily:'Inter,sans-serif'}}
            />
          </div>
          <div>
            <label style={{fontSize:'0.6rem',letterSpacing:'0.12em',textTransform:'uppercase',color:'#5a5a78',display:'block',marginBottom:'0.5rem'}}>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={e=>setPassword(e.target.value)}
              required
              style={{width:'100%',background:'#13131f',border:'1px solid rgba(255,255,255,0.07)',color:'#ededf5',padding:'0.75rem 1rem',borderRadius:12,fontSize:'0.9rem',outline:'none',fontFamily:'Inter,sans-serif'}}
            />
          </div>
          {error && <div style={{background:'rgba(248,113,113,0.1)',border:'1px solid rgba(248,113,113,0.3)',color:'#f87171',padding:'0.75rem 1rem',borderRadius:10,fontSize:'0.82rem'}}>{error}</div>}
          <button
            type="submit"
            disabled={loading}
            style={{background:'linear-gradient(135deg,#6d28d9,#8b5cf6)',color:'#fff',padding:'0.9rem',borderRadius:12,border:'none',fontWeight:700,fontSize:'0.78rem',letterSpacing:'0.1em',textTransform:'uppercase',cursor:'pointer',marginTop:'0.5rem',opacity:loading?0.7:1}}
          >
            {loading ? 'Connexion...' : 'Se connecter →'}
          </button>
        </form>
      </div>
      <a href="/" style={{marginTop:'1.5rem',fontSize:'0.75rem',color:'#5a5a78'}}>← Retour au portfolio</a>
    </div>
  )
}
