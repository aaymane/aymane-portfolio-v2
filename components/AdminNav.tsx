'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function AdminNav({ back }: { back?: string }) {
  const router = useRouter()

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <nav className="admin-nav">
      <Link href="/" style={{
        fontFamily: 'Syne, sans-serif',
        fontWeight: 800,
        background: 'linear-gradient(135deg,#a78bfa,#22d3ee)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        textDecoration: 'none',
        fontSize: '1rem',
      }}>
        AYMANE AMRI
      </Link>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        {back && (
          <Link href={back} className="btn btn-ghost btn-sm">← Projets</Link>
        )}
        <button className="btn btn-ghost btn-sm" onClick={logout}>
          Déconnexion
        </button>
      </div>
    </nav>
  )
}
