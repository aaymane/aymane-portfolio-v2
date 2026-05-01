'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Project } from '@/lib/types'
import ProjectForm from '@/components/ProjectForm'

export default function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const [project, setProject] = useState<Project|null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    params.then(({ id }) => {
      supabase.from('projects').select('*').eq('id', id).single()
        .then(({ data }) => { setProject(data); setLoading(false) })
    })
  }, [params])

  return (
    <>
      <nav className="admin-nav">
        <span style={{fontFamily:'Syne,sans-serif',fontWeight:800,background:'linear-gradient(135deg,#a78bfa,#22d3ee)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>AYMANE AMRI</span>
        <Link href="/admin" className="btn btn-ghost btn-sm">← Projets</Link>
      </nav>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="sidebar-section">Contenu</div>
          <Link href="/admin" className="sidebar-link">◈  Projets</Link>
          <Link href="/admin/new" className="sidebar-link">+  Nouveau projet</Link>
          <div className="sidebar-section">Paramètres</div>
          <Link href="/admin/settings" className="sidebar-link">◎  Mes infos</Link>
          <Link href="/" className="sidebar-link">→  Voir le portfolio</Link>
        </aside>
        <main className="admin-main">
          <div className="admin-header">
            <div>
              <div className="admin-title">Modifier le projet</div>
              <div className="admin-sub">{project?.title || '...'}</div>
            </div>
          </div>
          {loading
            ? <div className="loading">Chargement...</div>
            : project
              ? <ProjectForm initial={project} isEdit />
              : <div className="loading">Projet introuvable.</div>
          }
        </main>
      </div>
    </>
  )
}
