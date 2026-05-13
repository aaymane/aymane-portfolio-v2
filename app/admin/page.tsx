'use client'
import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Project } from '@/lib/types'
import AdminNav from '@/components/AdminNav'

const CAT_CLASS: Record<string,string> = {
  'Direction Artistique':'cat-da','Motion Design':'cat-motion','Photo':'cat-photo',
  'Identité Visuelle':'cat-id','UI/UX':'cat-ui','Développement':'cat-dev'
}

export default function AdminPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading,  setLoading]  = useState(true)
  const [toast,    setToast]    = useState({ msg:'', show:false, error:false })

  const showToast = (msg:string, error=false) => {
    setToast({msg,show:true,error})
    setTimeout(()=>setToast(t=>({...t,show:false})),2500)
  }

  const load = useCallback(async () => {
    const { data } = await supabase.from('projects').select('*').order('order_index')
    setProjects(data||[])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function del(id:string, title:string) {
    if(!confirm(`Supprimer "${title}" ?`)) return
    await supabase.from('projects').delete().eq('id',id)
    setProjects(ps=>ps.filter(p=>p.id!==id))
    showToast('Supprimé')
  }

  async function move(index: number, dir: -1 | 1) {
    const newList = [...projects]
    const target = index + dir
    if (target < 0 || target >= newList.length) return

    // swap in local state
    ;[newList[index], newList[target]] = [newList[target], newList[index]]

    // reassign order_index sequentially
    const updated = newList.map((p, i) => ({ ...p, order_index: i }))
    setProjects(updated)

    // persist both swapped rows in Supabase
    await Promise.all([
      supabase.from('projects').update({ order_index: updated[index].order_index }).eq('id', updated[index].id),
      supabase.from('projects').update({ order_index: updated[target].order_index }).eq('id', updated[target].id),
    ])
    showToast('Ordre mis à jour ✓')
  }

  return (
    <>
      <AdminNav />

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="sidebar-section">Contenu</div>
          <Link href="/admin"     className="sidebar-link active">◈ &nbsp; Projets</Link>
          <Link href="/admin/new" className="sidebar-link">+ &nbsp; Nouveau projet</Link>
          <div className="sidebar-section">Paramètres</div>
          <Link href="/admin/settings" className="sidebar-link">◎ &nbsp; Mes infos</Link>
          <div style={{height:'1px',background:'rgba(255,255,255,0.05)',margin:'1.5rem 1.5rem'}} />
          <Link href="/" className="sidebar-link">→ &nbsp; Voir le portfolio</Link>
        </aside>

        <main className="admin-main">
          <div className="admin-header">
            <div>
              <div className="admin-title">Mes projets</div>
              <div className="admin-sub">{projects.length} projet{projects.length!==1?'s':''}</div>
            </div>
            <Link href="/admin/new" className="btn btn-acid">+ Nouveau projet</Link>
          </div>

          <div className="stats-grid">
            <div className="stat-card"><div className="stat-label">Total</div><div className="stat-value">{projects.length}</div></div>
            <div className="stat-card"><div className="stat-label">DA</div><div className="stat-value" style={{fontSize:'1.6rem',color:'var(--off)'}}>{projects.filter(p=>p.category==='Direction Artistique').length}</div></div>
            <div className="stat-card"><div className="stat-label">Motion</div><div className="stat-value" style={{fontSize:'1.6rem',color:'var(--off)'}}>{projects.filter(p=>p.category==='Motion Design').length}</div></div>
            <div className="stat-card"><div className="stat-label">Dev</div><div className="stat-value" style={{fontSize:'1.6rem',color:'var(--off)'}}>{projects.filter(p=>p.category==='Développement').length}</div></div>
          </div>

          {loading ? <div className="loading">Chargement...</div> : (
            <div className="projects-list">
              {projects.map(p=>(
                <div className="project-row" key={p.id}>
                  {p.cover_url
                    ? <Image src={p.cover_url} alt={p.title} width={48} height={48} style={{borderRadius:8,objectFit:'cover',flexShrink:0}} />
                    : <div className="row-thumb-placeholder" style={{background:p.color+'22',color:p.color}}>{p.title.charAt(0)}</div>
                  }
                  <div className="row-info">
                    <div className="row-name">{p.title}</div>
                    <div className="row-meta">{p.year} · {p.description?.substring(0,55)}...</div>
                  </div>
                  <span className={`cat-pill ${CAT_CLASS[p.category]||'cat-da'}`}>{p.category}</span>
                  <div className="row-order">
                    <button className="order-btn" onClick={()=>move(projects.indexOf(p), -1)} disabled={projects.indexOf(p)===0} title="Monter">↑</button>
                    <span className="order-num">{projects.indexOf(p)+1}</span>
                    <button className="order-btn" onClick={()=>move(projects.indexOf(p), 1)} disabled={projects.indexOf(p)===projects.length-1} title="Descendre">↓</button>
                  </div>
                  <div className="row-actions">
                    <Link href={`/admin/edit/${p.id}`} className="btn btn-ghost btn-sm">Éditer</Link>
                    <button className="btn-danger" onClick={()=>del(p.id,p.title)}>Supprimer</button>
                  </div>
                </div>
              ))}
              {projects.length===0&&<div className="empty-state">Aucun projet. <Link href="/admin/new" style={{color:'var(--p3)'}}>Ajouter →</Link></div>}
            </div>
          )}
        </main>
      </div>

      <div className={`toast${toast.show?' show':''}${toast.error?' error':''}`}>{toast.msg}</div>
    </>
  )
}
