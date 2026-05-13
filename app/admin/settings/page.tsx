'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import AdminNav from '@/components/AdminNav'
import { Profile } from '@/lib/types'

const EMPTY: Profile = {
  name: '',
  title: '',
  bio: '',
  email: '',
  location: '',
  instagram_url: '',
  behance_url: '',
  linkedin_url: '',
  github_url: '',
}

export default function SettingsPage() {
  const [form, setForm] = useState<Profile>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle')

  useEffect(() => {
    fetch('/api/profile')
      .then(r => r.json())
      .then(data => {
        if (data && !data.error) setForm({ ...EMPTY, ...data })
      })
      .finally(() => setLoading(false))
  }, [])

  const set = (field: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }))

  async function save() {
    setSaving(true)
    setStatus('idle')
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      setStatus('saved')
      setTimeout(() => setStatus('idle'), 2500)
    } catch {
      setStatus('error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <AdminNav back="/admin" />
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="sidebar-section">Contenu</div>
          <Link href="/admin"     className="sidebar-link">◈ &nbsp; Projets</Link>
          <Link href="/admin/new" className="sidebar-link">+ &nbsp; Nouveau projet</Link>
          <div className="sidebar-section">Paramètres</div>
          <Link href="/admin/settings" className="sidebar-link active">◎ &nbsp; Mes infos</Link>
          <div style={{height:'1px',background:'rgba(255,255,255,0.05)',margin:'1.5rem 1.5rem'}} />
          <Link href="/" className="sidebar-link">→ &nbsp; Voir le portfolio</Link>
        </aside>
        <main className="admin-main">
          <div className="admin-header">
            <div>
              <div className="admin-title">Mes informations</div>
              <div className="admin-sub">Profil public</div>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '2rem', color: 'var(--muted)' }}>Chargement…</div>
          ) : (
            <>
              <div className="form-card">
                <div className="form-section">Profil</div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Nom</label>
                    <input className="form-input" value={form.name} onChange={set('name')} placeholder="Aymane Amri" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Titre</label>
                    <input className="form-input" value={form.title} onChange={set('title')} placeholder="Art Director & Creative Developer" />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Bio</label>
                    <textarea className="form-input" value={form.bio} onChange={set('bio')} rows={3} placeholder="Je crée des expériences visuelles…" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" type="email" value={form.email} onChange={set('email')} placeholder="hello@aymane.com" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Localisation</label>
                    <input className="form-input" value={form.location} onChange={set('location')} placeholder="Paris, France" />
                  </div>
                </div>
              </div>

              <div className="form-card" style={{ marginTop: '1.5rem' }}>
                <div className="form-section">Réseaux sociaux</div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Instagram</label>
                    <input className="form-input" value={form.instagram_url} onChange={set('instagram_url')} placeholder="https://instagram.com/..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Behance</label>
                    <input className="form-input" value={form.behance_url} onChange={set('behance_url')} placeholder="https://behance.net/..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">LinkedIn</label>
                    <input className="form-input" value={form.linkedin_url} onChange={set('linkedin_url')} placeholder="https://linkedin.com/in/..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">GitHub</label>
                    <input className="form-input" value={form.github_url} onChange={set('github_url')} placeholder="https://github.com/..." />
                  </div>
                </div>
              </div>

              <div className="form-actions">
                {status === 'error' && (
                  <span style={{ color: '#ef4444', fontSize: '0.85rem' }}>
                    Erreur — vérifie ta connexion Supabase.
                  </span>
                )}
                <button className="btn btn-acid" onClick={save} disabled={saving}>
                  {saving ? 'Enregistrement…' : status === 'saved' ? 'Enregistré ✓' : 'Enregistrer →'}
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    </>
  )
}
