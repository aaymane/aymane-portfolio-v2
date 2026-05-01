'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function AdminNav({ back }: { back?: string }) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <>
      <style>{`
        .admin-nav-logo {
          font-family: Syne, sans-serif;
          font-weight: 800;
          font-size: 1rem;
          background: linear-gradient(135deg,#a78bfa,#22d3ee);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-decoration: none;
        }
        .admin-nav-actions { display: flex; gap: 0.75rem; align-items: center; }
        .admin-mobile-menu-btn {
          display: none;
          background: none;
          border: 1px solid rgba(255,255,255,0.1);
          color: #ededf5;
          border-radius: 8px;
          padding: 0.4rem 0.7rem;
          font-size: 1.1rem;
          cursor: pointer;
          line-height: 1;
        }
        .admin-mobile-drawer {
          display: none;
          flex-direction: column;
          background: #08080f;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          padding: 0.5rem 0;
          position: sticky;
          top: 65px;
          z-index: 99;
        }
        .admin-mobile-drawer.open { display: flex; }
        .admin-drawer-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.85rem 1.5rem;
          font-size: 0.78rem;
          color: #5a5a78;
          text-decoration: none;
          background: none;
          border: none;
          font-family: Inter, sans-serif;
          text-align: left;
          cursor: pointer;
          width: 100%;
          transition: all 0.15s;
        }
        .admin-drawer-link:hover { color: #ededf5; background: rgba(255,255,255,0.04); }
        .admin-drawer-link.danger { color: #f87171; }
        .admin-drawer-sep { height: 1px; background: rgba(255,255,255,0.05); margin: 0.4rem 1.5rem; }
        @media (max-width: 768px) {
          .admin-mobile-menu-btn { display: flex; align-items: center; }
          .admin-nav-actions .btn { display: none; }
        }
      `}</style>

      <nav className="admin-nav">
        <Link href="/" className="admin-nav-logo">AYMANE AMRI</Link>
        <div className="admin-nav-actions">
          {back && (
            <Link href={back} className="btn btn-ghost btn-sm">← Projets</Link>
          )}
          <button className="btn btn-ghost btn-sm" onClick={logout}>
            Déconnexion
          </button>
          <button
            className="admin-mobile-menu-btn"
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Menu admin"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      <div className={`admin-mobile-drawer${menuOpen ? ' open' : ''}`}>
        <Link href="/admin" className="admin-drawer-link" onClick={() => setMenuOpen(false)}>◈ &nbsp; Projets</Link>
        <Link href="/admin/new" className="admin-drawer-link" onClick={() => setMenuOpen(false)}>+ &nbsp; Nouveau projet</Link>
        <Link href="/admin/settings" className="admin-drawer-link" onClick={() => setMenuOpen(false)}>◎ &nbsp; Mes infos</Link>
        <div className="admin-drawer-sep" />
        <Link href="/" className="admin-drawer-link" onClick={() => setMenuOpen(false)}>→ &nbsp; Voir le portfolio</Link>
        {back && <Link href={back} className="admin-drawer-link" onClick={() => setMenuOpen(false)}>← Retour</Link>}
        <button className="admin-drawer-link danger" onClick={logout}>⏻ &nbsp; Déconnexion</button>
      </div>
    </>
  )
}
