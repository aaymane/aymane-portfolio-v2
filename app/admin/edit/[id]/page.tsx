'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Project } from '@/lib/types'
import ProjectForm from '@/components/ProjectForm'
import AdminNav from '@/components/AdminNav'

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
      <AdminNav back="/admin" />
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="sidebar-section">Contenu</div>
          <Link href="/admin"     className="sidebar-link">◈ &nbsp; Projets</Link>
          <Link href="/admin/new" className="sidebar-link">+ &nbsp; Nouveau projet</Link>
          <div className="sidebar-section">Paramètres</div>
          <Link href="/admin/settings" className="sidebar-link">◎ &nbsp; Mes infos</Link>
          <div style={{height:'1px',background:'rgba(255,255,255,0.05)',margin:'1.5rem 1.5rem'}} />
          <Link href="/" className="sidebar-link">→ &nbsp; Voir le portfolio</Link>
        </aside>
        <main className="admin-main">
          <div className="admin-header">
            <div><div className="admin-title">Modifier le projet</div><div className="admin-sub">{project?.title||'...'}</div></div>
          </div>
          {loading ? <div className="loading">Chargement...</div>
            : project ? <ProjectForm initial={project} isEdit />
            : <div className="loading">Projet introuvable.</div>}
        </main>
      </div>
    </>
  )
}
