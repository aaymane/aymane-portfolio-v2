'use client'
import { useState, useCallback } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useDropzone } from 'react-dropzone'
import { supabase } from '@/lib/supabase'
import { Project, Category } from '@/lib/types'

const COLORS  = ['#8b5cf6','#06b6d4','#f59e0b','#ec4899','#10b981','#f97316','#ffffff']
const CATS: Category[] = ['Direction Artistique','Motion Design','Photo','Identité Visuelle','UI/UX','Développement']

export default function ProjectForm({ initial, isEdit }: { initial?: Partial<Project>; isEdit?: boolean }) {
  const router = useRouter()
  const [title,    setTitle]    = useState(initial?.title    || '')
  const [year,     setYear]     = useState(initial?.year     || new Date().getFullYear().toString())
  const [category, setCategory] = useState<Category>(initial?.category || 'Direction Artistique')
  const [desc,     setDesc]     = useState(initial?.description || '')
  const [tags,     setTags]     = useState(initial?.tags?.join(', ') || '')
  const [color,     setColor]     = useState(initial?.color     || '#8b5cf6')
  const [coverUrl,  setCoverUrl]  = useState<string|null>(initial?.cover_url || null)
  const [githubUrl, setGithubUrl] = useState(initial?.github_url || '')
  const [liveUrl,   setLiveUrl]   = useState(initial?.live_url   || '')
  const [urlInput,  setUrlInput]  = useState('')
  const [uploading,setUploading]= useState(false)
  const [saving,   setSaving]   = useState(false)
  const [toast,    setToast]    = useState({ msg:'', show:false, error:false })

  const showToast = (msg:string, error=false) => {
    setToast({msg,show:true,error})
    setTimeout(()=>setToast(t=>({...t,show:false})),2500)
  }

  const onDrop = useCallback(async (files: File[]) => {
    const file = files[0]; if(!file) return
    setUploading(true)
    const path = `covers/${Date.now()}.${file.name.split('.').pop()}`
    const { error } = await supabase.storage.from('portfolio').upload(path, file, { upsert:true })
    if(error){ console.error('Storage upload error:', error); showToast(error.message || 'Erreur upload', true); setUploading(false); return }
    const { data } = supabase.storage.from('portfolio').getPublicUrl(path)
    setCoverUrl(data.publicUrl)
    setUploading(false)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept:{'image/*':['.jpg','.jpeg','.png','.webp','.gif']}, maxFiles:1
  })

  async function save() {
    if(!title.trim()){ showToast('Le titre est requis',true); return }
    setSaving(true)
    const payload = {
      title, year, category, description:desc,
      tags: tags.split(',').map(t=>t.trim()).filter(Boolean),
      color, cover_url: coverUrl,
      github_url: githubUrl.trim() || null,
      live_url:   liveUrl.trim()   || null,
    }
    if(isEdit && initial?.id){
      const { error } = await supabase.from('projects').update(payload).eq('id',initial.id)
      if(error){ console.error('Supabase update error:', error); showToast(error.message || 'Erreur de mise à jour', true); setSaving(false); return }
      showToast('Mis à jour ✓')
    } else {
      const { data:last } = await supabase.from('projects').select('order_index').order('order_index',{ascending:false}).limit(1)
      const order_index = last?.[0]?.order_index != null ? last[0].order_index+1 : 0
      const { error } = await supabase.from('projects').insert({...payload,order_index})
      if(error){ console.error('Supabase insert error:', error); showToast(error.message || 'Erreur de création', true); setSaving(false); return }
      showToast('Projet publié ✓')
    }
    setSaving(false)
    setTimeout(()=>router.push('/admin'),800)
  }

  return (
    <>
      <div className="form-card">
        <div className="form-section">Informations</div>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Titre *</label>
            <input className="form-input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Nom du projet" />
          </div>
          <div className="form-group">
            <label className="form-label">Année</label>
            <input className="form-input" value={year} onChange={e=>setYear(e.target.value)} placeholder="2024" />
          </div>
          <div className="form-group">
            <label className="form-label">Catégorie</label>
            <select className="form-input" value={category} onChange={e=>setCategory(e.target.value as Category)}>
              {CATS.map(c=><option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Tags (virgule)</label>
            <input className="form-input" value={tags} onChange={e=>setTags(e.target.value)} placeholder="Branding, Print..." />
          </div>
          <div className="form-group full">
            <label className="form-label">Description</label>
            <textarea className="form-input" value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Courte description..." />
          </div>
          <div className="form-group">
            <label className="form-label">Lien GitHub</label>
            <input className="form-input" value={githubUrl} onChange={e=>setGithubUrl(e.target.value)} placeholder="https://github.com/..." />
          </div>
          <div className="form-group">
            <label className="form-label">Live Demo</label>
            <input className="form-input" value={liveUrl} onChange={e=>setLiveUrl(e.target.value)} placeholder="https://..." />
          </div>
        </div>
      </div>

      <div className="form-card">
        <div className="form-section">Couverture</div>
        <div className="form-group" style={{marginBottom:'1.25rem'}}>
          <label className="form-label">Couleur dominante</label>
          <div className="color-swatches">
            {COLORS.map(c=>(
              <div key={c} className={`swatch${c===color?' selected':''}`} style={{background:c}} onClick={()=>setColor(c)} />
            ))}
          </div>
        </div>
        {coverUrl ? (
          <div className="cover-preview-wrap">
            <Image src={coverUrl} alt="cover" width={800} height={150} className="cover-preview" />
            <button className="remove-cover-btn" onClick={()=>setCoverUrl(null)}>✕</button>
          </div>
        ) : (
          <div className="cover-preview-placeholder" style={{background:color+'22',color}}>
            {title.charAt(0)||'?'}
          </div>
        )}
        <div {...getRootProps()} className={`upload-zone${isDragActive?' drag-over':''}`} style={{marginBottom:'1rem'}}>
          <input {...getInputProps()} />
          <p>{uploading?'Upload...' : isDragActive?'Drop ici !' : <><strong>Clique ou glisse</strong> une image</>}</p>
          <small style={{fontSize:'0.65rem',color:'#555',display:'block',marginTop:'0.3rem'}}>JPG, PNG, WebP — 8MB max</small>
        </div>
        <div style={{display:'flex',gap:'0.5rem'}}>
          <input className="form-input" value={urlInput} onChange={e=>setUrlInput(e.target.value)} placeholder="Ou colle une URL d'image..." style={{flex:1}} onKeyDown={e=>{ if(e.key==='Enter'&&urlInput.trim()){setCoverUrl(urlInput.trim());setUrlInput('')}}} />
          <button className="btn btn-ghost" onClick={()=>{if(urlInput.trim()){setCoverUrl(urlInput.trim());setUrlInput('')}}} style={{flexShrink:0}}>OK</button>
        </div>
      </div>

      <div className="form-actions">
        <button className="btn btn-ghost" onClick={()=>router.push('/admin')}>Annuler</button>
        <button className="btn btn-acid" onClick={save} disabled={saving}>
          {saving?'Sauvegarde...' : isEdit?'Mettre à jour →':'Publier →'}
        </button>
      </div>

      <div className={`toast${toast.show?' show':''}${toast.error?' error':''}`}>{toast.msg}</div>
    </>
  )
}
// images multiple handled via cover_url + images[]
