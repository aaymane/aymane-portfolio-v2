import Link from 'next/link'
import ProjectForm from '@/components/ProjectForm'
import AdminNav from '@/components/AdminNav'

export default function NewPage() {
  return (
    <>
      <AdminNav back="/admin" />
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="sidebar-section">Contenu</div>
          <Link href="/admin"     className="sidebar-link">◈ &nbsp; Projets</Link>
          <Link href="/admin/new" className="sidebar-link active">+ &nbsp; Nouveau projet</Link>
          <div className="sidebar-section">Paramètres</div>
          <Link href="/admin/settings" className="sidebar-link">◎ &nbsp; Mes infos</Link>
          <div style={{height:'1px',background:'rgba(255,255,255,0.05)',margin:'1.5rem 1.5rem'}} />
          <Link href="/" className="sidebar-link">→ &nbsp; Voir le portfolio</Link>
        </aside>
        <main className="admin-main">
          <div className="admin-header">
            <div><div className="admin-title">Nouveau projet</div><div className="admin-sub">Remplis les informations</div></div>
          </div>
          <ProjectForm />
        </main>
      </div>
    </>
  )
}
