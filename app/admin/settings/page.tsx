'use client'
import { useState } from 'react'
import Link from 'next/link'
import AdminNav from '@/components/AdminNav'

export default function SettingsPage() {
  const [saved, setSaved] = useState(false)
  const save = () => { setSaved(true); setTimeout(()=>setSaved(false),2000) }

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
            <div><div className="admin-title">Mes informations</div><div className="admin-sub">Profil public</div></div>
          </div>
          <div className="form-card">
            <div className="form-section">Profil</div>
            <div className="form-grid">
              <div className="form-group"><label className="form-label">Nom</label><input className="form-input" defaultValue="Aymane Amri" /></div>
              <div className="form-group"><label className="form-label">Titre</label><input className="form-input" defaultValue="Art Director & Creative Developer" /></div>
              <div className="form-group full"><label className="form-label">Bio</label><textarea className="form-input" defaultValue="Je crée des expériences visuelles et numériques à la frontière du design et du code." /></div>
              <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" placeholder="hello@aymane.com" /></div>
              <div className="form-group"><label className="form-label">Localisation</label><input className="form-input" defaultValue="Paris, France" /></div>
              <div className="form-group"><label className="form-label">Instagram</label><input className="form-input" placeholder="@aymane.amri" /></div>
              <div className="form-group"><label className="form-label">Behance</label><input className="form-input" placeholder="behance.net/..." /></div>
              <div className="form-group"><label className="form-label">LinkedIn</label><input className="form-input" placeholder="linkedin.com/in/..." /></div>
              <div className="form-group"><label className="form-label">GitHub</label><input className="form-input" placeholder="github.com/..." /></div>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn-acid" onClick={save}>{saved?'Enregistré ✓':'Enregistrer →'}</button>
          </div>
        </main>
      </div>
    </>
  )
}
