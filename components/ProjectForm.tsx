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
  const [color,    setColor]    = useState(initial?.color    || '#8b5cf6')
  const [images,   setImages]   = useState<string[]>([
    ...(initial?.cover_url ? [initial.cover_url] : []),
    ...((initial as any)?.images || []),
  ])
  const [githubUrl, setGithubUrl] = useState(initial?.github_url || '')
  const [liveUrl,   setLiveUrl]   = useState(initial?.live_url   || '')
  const [urlInput, setUrlInput] = useState('')
  const [uploading,setUploading]= useState(false)
  const [saving,   setSaving]   = useState(false)
  const [toast,    setToast]    = useState({ msg:'', show:false, error:false })

  const showToast = (msg:string, error=false) => {
    setToast({msg,show:true,error})
    setTimeout(()=>setToast(t=>({...t,show:false})),2500)
  }

  const onDrop = useCallback(async (files: File[]) => {
    setUploading(true)
    const urls: string[] = []
    for (const file of files) {
      const path = `covers/${Date.now()}-${Math.random().toString(36).slice(2)}.${file.name.split('.').pop()}`
      const { error } = await supabase.storage.from('portfolio').upload(path, file, { upsert:true })
      if (!error) {
        const { data } = supabase.storage.from('portfolio').getPublicUrl(path)
        urls.push(data.publicUrl)
      }
    }
    setImages(prev => [...prev, ...urls])
    setUploading(false)
    showToast(`${urls.length} image(s) ajoutée(s) ✓`)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept:{'image/*':['.jpg','.jpeg','.png','.webp','.gif']}, multiple: true
  })

  function addUrl() {
    if (!urlInput.trim()) return
    setImages(prev => [...prev, urlInput.trim()])
    setUrlInput('')
  }

  function removeImage(idx: number) {
    setImages(prev => prev.filter((_, i) => i !== idx))
  }

  function moveImage(from: number, to: number) {
    setImages(prev => {
      const arr = [...prev]
      const [item] = arr.splice(from, 1)
      arr.splice(to, 0, item)
      return arr
    })
  }

  async function save() {
    if (!title.trim()) { showToast('Le titre est requis', true); return }
    setSaving(true)
    const payload = {
      title, year, category, description: desc,
      tags: tags.split(',').map(t=>t.trim()).filter(Boolean),
      color,
      cover_url: images[0] || null,
      images: images.slice(1),
      github_url: githubUrl.trim() || null,
      live_url: liveUrl.trim() || null,
    }
    if (isEdit && initial?.id) {
      const { error } = await supabase.from('projects').update(payload).eq('id', initial.id)
      if (error) { showToast('Erreur', true); setSaving(false); return }
      showToast('Mis à jour ✓')
    } else {
      const { data:last } = await supabase.from('projects').select('order_index').order('order_index',{ascending:false}).limit(1)
      const order_index = last?.[0]?.order_index != null ? last[0].order_index+1 : 0
      const { error } = await supabase.from('projects').insert({...payload, order_index})
      if (error) { showToast('Erreur', true); setSaving(false); return }
      showToast('Projet publié ✓')
    }
    setSaving(false)
    setTimeout(() => router.push('/admin'), 800)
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
          <div className="form-group">
            <label className="form-label">Lien live</label>
            <input className="form-input" value={liveUrl} onChange={e=>setLiveUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="form-group">
            <label className="form-label">Lien GitHub</label>
            <input className="form-input" value={githubUrl} onChange={e=>setGithubUrl(e.target.value)} placeholder="https://github.com/..." />
          </div>
          <div className="form-group full">
            <label className="form-label">Description</label>
            <textarea className="form-input" value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Courte description..." />
          </div>
        </div>
      </div>

      <div className="form-card">
        <div className="form-section">Images du projet</div>
        <p style={{fontSize:'0.75rem',color:'var(--muted)',marginBottom:'1.25rem'}}>
          La première image sera la couverture. Tu peux en ajouter plusieurs pour la galerie.
        </p>

        <div className="form-group" style={{marginBottom:'1.25rem'}}>
          <label className="form-label">Couleur dominante</label>
          <div className="color-swatches">
            {COLORS.map(c=>(
              <div key={c} className={`swatch${c===color?' selected':''}`} style={{background:c}} onClick={()=>setColor(c)} />
            ))}
          </div>
        </div>

        {/* Image grid */}
        {images.length > 0 && (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))',gap:'0.75rem',marginBottom:'1rem'}}>
            {images.map((img, i) => (
              <div key={i} style={{position:'relative',borderRadius:10,overflow:'hidden',border:`2px solid ${i===0?'rgba(139,92,246,0.6)':'rgba(255,255,255,0.06)'}`,aspectRatio:'4/3'}}>
                <Image src={img} alt="" fill style={{objectFit:'cover'}} />
                {i === 0 && (
                  <div style={{position:'absolute',top:'0.4rem',left:'0.4rem',background:'rgba(139,92,246,0.9)',color:'#fff',fontSize:'0.55rem',padding:'0.2rem 0.5rem',borderRadius:'100px',letterSpacing:'0.08em',textTransform:'uppercase'}}>
                    Couverture
                  </div>
                )}
                <div style={{position:'absolute',top:'0.4rem',right:'0.4rem',display:'flex',gap:'0.3rem'}}>
                  {i > 0 && (
                    <button onClick={()=>moveImage(i,i-1)} style={{background:'rgba(4,4,10,0.8)',border:'none',color:'#fff',width:24,height:24,borderRadius:'50%',cursor:'pointer',fontSize:'0.7rem',display:'flex',alignItems:'center',justifyContent:'center'}}>←</button>
                  )}
                  {i < images.length-1 && (
                    <button onClick={()=>moveImage(i,i+1)} style={{background:'rgba(4,4,10,0.8)',border:'none',color:'#fff',width:24,height:24,borderRadius:'50%',cursor:'pointer',fontSize:'0.7rem',display:'flex',alignItems:'center',justifyContent:'center'}}>→</button>
                  )}
                  <button onClick={()=>removeImage(i)} style={{background:'rgba(248,113,113,0.8)',border:'none',color:'#fff',width:24,height:24,borderRadius:'50%',cursor:'pointer',fontSize:'0.8rem',display:'flex',alignItems:'center',justifyContent:'center'}}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Drop zone */}
        <div {...getRootProps()} className={`upload-zone${isDragActive?' drag-over':''}`} style={{marginBottom:'1rem'}}>
          <input {...getInputProps()} />
          <p>{uploading ? 'Upload en cours...' : isDragActive ? 'Dépose ici !' : <><strong>Clique ou glisse</strong> plusieurs images</>}</p>
          <small style={{fontSize:'0.65rem',color:'#555',display:'block',marginTop:'0.3rem'}}>JPG, PNG, WebP — plusieurs fichiers acceptés</small>
        </div>

        {/* URL input */}
        <div style={{display:'flex',gap:'0.5rem'}}>
          <input className="form-input" value={urlInput} onChange={e=>setUrlInput(e.target.value)} placeholder="Ou colle une URL d'image..." style={{flex:1}} onKeyDown={e=>{ if(e.key==='Enter') addUrl() }} />
          <button className="btn btn-ghost" onClick={addUrl} style={{flexShrink:0}}>Ajouter</button>
        </div>
      </div>

      <div className="form-actions">
        <button className="btn btn-ghost" onClick={()=>router.push('/admin')}>Annuler</button>
        <button className="btn btn-acid" onClick={save} disabled={saving}>
          {saving ? 'Sauvegarde...' : isEdit ? 'Mettre à jour →' : 'Publier →'}
        </button>
      </div>

      <div className={`toast${toast.show?' show':''}${toast.error?' error':''}`}>{toast.msg}</div>
    </>
  )
}
