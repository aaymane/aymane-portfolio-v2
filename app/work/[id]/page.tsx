'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Project } from '@/lib/types'

const CAT_COLOR: Record<string, string> = {
  'Direction Artistique': '#8b5cf6',
  'Motion Design': '#06b6d4',
  'Photo': '#f59e0b',
  'Identité Visuelle': '#8b5cf6',
  'UI/UX': '#06b6d4',
  'Développement': '#10b981',
}

export default function ProjectPage() {
  const { id } = useParams()
  const router = useRouter()
  const [project, setProject] = useState<any>(null)
  const [activeImg, setActiveImg] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('projects').select('*').eq('id', id).single()
      .then(({ data }) => { setProject(data); setLoading(false) })
  }, [id])

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#04040a',display:'flex',alignItems:'center',justifyContent:'center',color:'#5a5a78',fontFamily:'Inter,sans-serif',fontStyle:'italic'}}>
      Chargement...
    </div>
  )

  if (!project) return (
    <div style={{minHeight:'100vh',background:'#04040a',display:'flex',alignItems:'center',justifyContent:'center',color:'#5a5a78',fontFamily:'Inter,sans-serif'}}>
      Projet introuvable. <Link href="/" style={{color:'#8b5cf6',marginLeft:'0.5rem'}}>Retour</Link>
    </div>
  )

  const allImages = [
    ...(project.cover_url ? [project.cover_url] : []),
    ...(project.images || []),
  ].filter(Boolean)

  return (
    <div style={{minHeight:'100vh',background:'#04040a',fontFamily:'Inter,sans-serif',color:'#ededf5'}}>

      {/* NAV */}
      <nav style={{position:'fixed',top:0,left:0,right:0,zIndex:100,display:'flex',justifyContent:'space-between',alignItems:'center',padding:'1.5rem 3rem',background:'rgba(4,4,10,0.9)',backdropFilter:'blur(20px)',borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
        <Link href="/" style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1rem',background:'linear-gradient(135deg,#a78bfa,#22d3ee)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>
          AYMANE AMRI
        </Link>
        <button onClick={() => router.back()} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',color:'#ededf5',padding:'0.5rem 1.2rem',borderRadius:'100px',fontSize:'0.72rem',letterSpacing:'0.1em',textTransform:'uppercase',cursor:'pointer',fontFamily:'Inter,sans-serif'}}>
          ← Retour
        </button>
      </nav>

      {/* HERO IMAGE */}
      <div style={{height:'100vh',position:'relative',overflow:'hidden',paddingTop:0}}>
        {allImages.length > 0 ? (
          <Image
            src={allImages[activeImg]}
            alt={project.title}
            fill
            style={{objectFit:'cover'}}
            priority
          />
        ) : (
          <div style={{width:'100%',height:'100%',background:`linear-gradient(135deg, ${project.color}18, ${project.color}08)`,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'Syne,sans-serif',fontSize:'8rem',fontWeight:800,color:project.color+'22'}}>
            {project.title.charAt(0)}
          </div>
        )}
        {/* Overlay gradient */}
        <div style={{position:'absolute',inset:0,background:'linear-gradient(to bottom, transparent 40%, rgba(4,4,10,0.95) 100%)'}} />

        {/* Project info over hero */}
        <div style={{position:'absolute',bottom:'3rem',left:'3rem',right:'3rem',zIndex:2}}>
          <p style={{fontSize:'0.65rem',letterSpacing:'0.2em',textTransform:'uppercase',color:CAT_COLOR[project.category]||'#8b5cf6',marginBottom:'0.75rem',display:'flex',alignItems:'center',gap:'0.5rem'}}>
            <span style={{width:20,height:1,background:CAT_COLOR[project.category]||'#8b5cf6',display:'inline-block'}} />
            {project.category}
          </p>
          <h1 style={{fontFamily:'Syne,sans-serif',fontSize:'clamp(2.5rem,7vw,5rem)',fontWeight:800,lineHeight:0.95,letterSpacing:'-0.04em',marginBottom:'1rem'}}>
            {project.title}
          </h1>
          <div style={{display:'flex',gap:'1rem',flexWrap:'wrap',alignItems:'center'}}>
            <span style={{fontSize:'0.72rem',color:'#5a5a78',padding:'0.3rem 0.8rem',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'100px'}}>{project.year}</span>
            {project.client && <span style={{fontSize:'0.72rem',color:'#5a5a78',padding:'0.3rem 0.8rem',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'100px'}}>Client: {project.client}</span>}
            {project.role && <span style={{fontSize:'0.72rem',color:'#5a5a78',padding:'0.3rem 0.8rem',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'100px'}}>{project.role}</span>}
            {project.tags?.map((t:string) => (
              <span key={t} style={{fontSize:'0.65rem',color:'#5a5a78',padding:'0.25rem 0.7rem',border:'1px solid rgba(255,255,255,0.06)',borderRadius:'100px'}}>{t}</span>
            ))}
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div style={{maxWidth:1100,margin:'0 auto',padding:'5rem 3rem'}}>

        {/* Description */}
        {project.description && (
          <div style={{display:'grid',gridTemplateColumns:'1fr 2fr',gap:'4rem',marginBottom:'5rem',alignItems:'start'}}>
            <div>
              <p style={{fontSize:'0.6rem',letterSpacing:'0.2em',textTransform:'uppercase',color:'#8b5cf6',marginBottom:'1rem',display:'flex',alignItems:'center',gap:'0.5rem'}}>
                <span style={{width:20,height:1,background:'#8b5cf6',display:'inline-block'}} />
                À propos
              </p>
              <div style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
                {project.github_url && (
                  <a href={project.github_url} target="_blank" rel="noreferrer" style={{display:'inline-flex',alignItems:'center',gap:'0.5rem',fontSize:'0.72rem',color:'#8b5cf6',textDecoration:'none',padding:'0.5rem 1rem',border:'1px solid rgba(139,92,246,0.3)',borderRadius:'100px',width:'fit-content'}}>
                    GitHub →
                  </a>
                )}
                {project.live_url && (
                  <a href={project.live_url} target="_blank" rel="noreferrer" style={{display:'inline-flex',alignItems:'center',gap:'0.5rem',fontSize:'0.72rem',color:'#06b6d4',textDecoration:'none',padding:'0.5rem 1rem',border:'1px solid rgba(6,182,212,0.3)',borderRadius:'100px',width:'fit-content'}}>
                    Voir le live →
                  </a>
                )}
              </div>
            </div>
            <p style={{fontSize:'1.05rem',color:'#9090aa',lineHeight:1.9,fontWeight:300,fontStyle:'italic'}}>
              {project.description}
            </p>
          </div>
        )}

        {/* GALLERY */}
        {allImages.length > 1 && (
          <div style={{marginBottom:'5rem'}}>
            <p style={{fontSize:'0.6rem',letterSpacing:'0.2em',textTransform:'uppercase',color:'#8b5cf6',marginBottom:'2rem',display:'flex',alignItems:'center',gap:'0.5rem'}}>
              <span style={{width:20,height:1,background:'#8b5cf6',display:'inline-block'}} />
              Galerie
            </p>

            {/* Main viewer */}
            <div style={{position:'relative',borderRadius:16,overflow:'hidden',marginBottom:'1rem',background:'#0e0e1a',border:'1px solid rgba(255,255,255,0.05)'}}>
              <Image
                src={allImages[activeImg]}
                alt={`${project.title} ${activeImg+1}`}
                width={1100}
                height={700}
                style={{width:'100%',height:'auto',display:'block',objectFit:'cover'}}
              />
              {/* Prev/Next */}
              {allImages.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImg(i => (i-1+allImages.length)%allImages.length)}
                    style={{position:'absolute',left:'1rem',top:'50%',transform:'translateY(-50%)',background:'rgba(4,4,10,0.8)',border:'1px solid rgba(255,255,255,0.1)',color:'#ededf5',width:44,height:44,borderRadius:'50%',cursor:'pointer',fontSize:'1rem',display:'flex',alignItems:'center',justifyContent:'center'}}
                  >←</button>
                  <button
                    onClick={() => setActiveImg(i => (i+1)%allImages.length)}
                    style={{position:'absolute',right:'1rem',top:'50%',transform:'translateY(-50%)',background:'rgba(4,4,10,0.8)',border:'1px solid rgba(255,255,255,0.1)',color:'#ededf5',width:44,height:44,borderRadius:'50%',cursor:'pointer',fontSize:'1rem',display:'flex',alignItems:'center',justifyContent:'center'}}
                  >→</button>
                  <div style={{position:'absolute',bottom:'1rem',right:'1rem',background:'rgba(4,4,10,0.8)',padding:'0.3rem 0.8rem',borderRadius:'100px',fontSize:'0.65rem',color:'#5a5a78'}}>
                    {activeImg+1} / {allImages.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            <div style={{display:'flex',gap:'0.5rem',flexWrap:'wrap'}}>
              {allImages.map((img:string, i:number) => (
                <div
                  key={i}
                  onClick={() => setActiveImg(i)}
                  style={{width:80,height:60,borderRadius:8,overflow:'hidden',cursor:'pointer',border:`2px solid ${activeImg===i ? '#8b5cf6' : 'rgba(255,255,255,0.06)'}`,transition:'border-color 0.2s',flexShrink:0}}
                >
                  <Image src={img} alt="" width={80} height={60} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Single image big display */}
        {allImages.length === 1 && (
          <div style={{borderRadius:16,overflow:'hidden',border:'1px solid rgba(255,255,255,0.05)',marginBottom:'5rem'}}>
            <Image src={allImages[0]} alt={project.title} width={1100} height={700} style={{width:'100%',height:'auto',display:'block'}} />
          </div>
        )}

        {/* Next project link */}
        <div style={{textAlign:'center',paddingTop:'3rem',borderTop:'1px solid rgba(255,255,255,0.05)'}}>
          <Link href="/" style={{display:'inline-flex',alignItems:'center',gap:'0.75rem',fontSize:'0.72rem',letterSpacing:'0.12em',textTransform:'uppercase',color:'#5a5a78',textDecoration:'none',transition:'color 0.2s'}}>
            ← Voir tous les projets
          </Link>
        </div>
      </div>
    </div>
  )
}
