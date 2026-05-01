'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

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
    <div className="wp-loading">Chargement...</div>
  )

  if (!project) return (
    <div className="wp-loading">
      Projet introuvable. <Link href="/" style={{color:'#8b5cf6',marginLeft:'0.5rem'}}>Retour</Link>
    </div>
  )

  const allImages = [
    ...(project.cover_url ? [project.cover_url] : []),
    ...(project.images || []),
  ].filter(Boolean)

  return (
    <>
      <style>{`
        .wp-loading {
          min-height: 100vh;
          background: #04040a;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #5a5a78;
          font-family: Inter, sans-serif;
          font-style: italic;
        }
        .wp-page {
          min-height: 100vh;
          background: #04040a;
          font-family: Inter, sans-serif;
          color: #ededf5;
          overflow-x: hidden;
        }
        .wp-nav {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 100;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem 3rem;
          background: rgba(4,4,10,0.9);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          box-sizing: border-box;
        }
        .wp-nav-logo {
          font-family: Syne, sans-serif;
          font-weight: 800;
          font-size: 1rem;
          background: linear-gradient(135deg, #a78bfa, #22d3ee);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-decoration: none;
        }
        .wp-back-btn {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          color: #ededf5;
          padding: 0.5rem 1.2rem;
          border-radius: 100px;
          font-size: 0.72rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          cursor: pointer;
          font-family: Inter, sans-serif;
          white-space: nowrap;
        }
        .wp-hero {
          height: 100svh;
          min-height: 500px;
          position: relative;
          overflow: hidden;
        }
        .wp-hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, transparent 40%, rgba(4,4,10,0.95) 100%);
          z-index: 1;
        }
        .wp-hero-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: Syne, sans-serif;
          font-size: 8rem;
          font-weight: 800;
        }
        .wp-hero-info {
          position: absolute;
          bottom: 3rem;
          left: 3rem;
          right: 3rem;
          z-index: 2;
        }
        .wp-hero-cat {
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          margin-bottom: 0.75rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .wp-hero-title {
          font-family: Syne, sans-serif;
          font-size: clamp(2rem, 7vw, 5rem);
          font-weight: 800;
          line-height: 0.95;
          letter-spacing: -0.04em;
          margin-bottom: 1rem;
          word-break: break-word;
          overflow-wrap: break-word;
        }
        .wp-hero-meta {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
          align-items: center;
        }
        .wp-meta-pill {
          font-size: 0.72rem;
          color: #5a5a78;
          padding: 0.3rem 0.8rem;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 100px;
          white-space: nowrap;
        }
        .wp-content {
          max-width: 1100px;
          margin: 0 auto;
          padding: 5rem 3rem;
          box-sizing: border-box;
        }
        .wp-section-label {
          font-size: 0.6rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #8b5cf6;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .wp-desc-grid {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: 4rem;
          margin-bottom: 5rem;
          align-items: start;
        }
        .wp-links { display: flex; flex-direction: column; gap: 0.75rem; }
        .wp-link-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.72rem;
          text-decoration: none;
          padding: 0.5rem 1rem;
          border-radius: 100px;
          width: fit-content;
        }
        .wp-link-gh  { color: #8b5cf6; border: 1px solid rgba(139,92,246,0.3); }
        .wp-link-live { color: #06b6d4; border: 1px solid rgba(6,182,212,0.3); }
        .wp-desc-text {
          font-size: 1.05rem;
          color: #9090aa;
          line-height: 1.9;
          font-weight: 300;
          font-style: italic;
        }
        .wp-gallery { margin-bottom: 5rem; }
        .wp-gallery-main {
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 1rem;
          background: #0e0e1a;
          border: 1px solid rgba(255,255,255,0.05);
        }
        .wp-nav-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(4,4,10,0.8);
          border: 1px solid rgba(255,255,255,0.1);
          color: #ededf5;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2;
        }
        .wp-counter {
          position: absolute;
          bottom: 1rem;
          right: 1rem;
          background: rgba(4,4,10,0.8);
          padding: 0.3rem 0.8rem;
          border-radius: 100px;
          font-size: 0.65rem;
          color: #5a5a78;
          z-index: 2;
        }
        .wp-thumbs { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .wp-thumb {
          width: 80px;
          height: 60px;
          border-radius: 8px;
          overflow: hidden;
          cursor: pointer;
          transition: border-color 0.2s;
          flex-shrink: 0;
        }
        .wp-single-img {
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.05);
          margin-bottom: 5rem;
        }
        .wp-footer {
          text-align: center;
          padding-top: 3rem;
          border-top: 1px solid rgba(255,255,255,0.05);
        }
        .wp-back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.72rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #5a5a78;
          text-decoration: none;
          transition: color 0.2s;
        }
        .wp-back-link:hover { color: #ededf5; }

        @media (max-width: 768px) {
          .wp-nav { padding: 1.25rem 1.5rem; }
          .wp-hero { height: 65svh; min-height: 420px; }
          .wp-hero-info { left: 1.5rem; right: 1.5rem; bottom: 1.75rem; }
          .wp-hero-placeholder { font-size: 5rem; }
          .wp-content { padding: 3rem 1.5rem; }
          .wp-desc-grid { grid-template-columns: 1fr; gap: 2rem; margin-bottom: 3rem; }
          .wp-gallery { margin-bottom: 3rem; }
          .wp-thumb { width: 64px; height: 48px; }
          .wp-single-img { margin-bottom: 3rem; }
          .wp-nav-btn { width: 36px; height: 36px; font-size: 0.85rem; }
        }

        @media (max-width: 480px) {
          .wp-nav { padding: 1rem 1.25rem; }
          .wp-nav-logo { font-size: 0.85rem; }
          .wp-back-btn { padding: 0.4rem 0.9rem; font-size: 0.65rem; }
          .wp-hero { height: 60svh; min-height: 360px; }
          .wp-hero-info { left: 1.25rem; right: 1.25rem; bottom: 1.25rem; }
          .wp-content { padding: 2.5rem 1.25rem; }
          .wp-desc-text { font-size: 0.92rem; }
          .wp-thumb { width: 52px; height: 40px; }
          .wp-hero-meta { gap: 0.5rem; }
          .wp-meta-pill { font-size: 0.65rem; padding: 0.25rem 0.6rem; }
          .wp-thumbs { gap: 0.35rem; }
        }

        @media (max-width: 360px) {
          .wp-hero { height: 55svh; min-height: 300px; }
          .wp-hero-info { left: 1rem; right: 1rem; bottom: 1rem; }
          .wp-content { padding: 2rem 1rem; }
          .wp-thumb { width: 44px; height: 34px; }
        }
      `}</style>

      <div className="wp-page">
        {/* NAV */}
        <nav className="wp-nav">
          <Link href="/" className="wp-nav-logo">AYMANE AMRI</Link>
          <button onClick={() => router.back()} className="wp-back-btn">← Retour</button>
        </nav>

        {/* HERO IMAGE */}
        <div className="wp-hero">
          {allImages.length > 0 ? (
            <Image
              src={allImages[activeImg]}
              alt={project.title}
              fill
              style={{objectFit:'cover'}}
              priority
            />
          ) : (
            <div
              className="wp-hero-placeholder"
              style={{background:`linear-gradient(135deg, ${project.color}18, ${project.color}08)`,color:project.color+'22'}}
            >
              {project.title.charAt(0)}
            </div>
          )}
          <div className="wp-hero-overlay" />

          <div className="wp-hero-info">
            <p className="wp-hero-cat" style={{color:CAT_COLOR[project.category]||'#8b5cf6'}}>
              <span style={{width:20,height:1,background:CAT_COLOR[project.category]||'#8b5cf6',display:'inline-block',flexShrink:0}} />
              {project.category}
            </p>
            <h1 className="wp-hero-title">{project.title}</h1>
            <div className="wp-hero-meta">
              <span className="wp-meta-pill">{project.year}</span>
              {project.client && <span className="wp-meta-pill">Client: {project.client}</span>}
              {project.role   && <span className="wp-meta-pill">{project.role}</span>}
              {project.tags?.map((t:string) => (
                <span key={t} className="wp-meta-pill" style={{fontSize:'0.65rem'}}>{t}</span>
              ))}
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="wp-content">

          {/* Description */}
          {project.description && (
            <div className="wp-desc-grid">
              <div>
                <p className="wp-section-label">
                  <span style={{width:20,height:1,background:'#8b5cf6',display:'inline-block'}} />
                  À propos
                </p>
                <div className="wp-links">
                  {project.github_url && (
                    <a href={project.github_url} target="_blank" rel="noreferrer" className="wp-link-btn wp-link-gh">
                      GitHub →
                    </a>
                  )}
                  {project.live_url && (
                    <a href={project.live_url} target="_blank" rel="noreferrer" className="wp-link-btn wp-link-live">
                      Voir le live →
                    </a>
                  )}
                </div>
              </div>
              <p className="wp-desc-text">{project.description}</p>
            </div>
          )}

          {/* GALLERY */}
          {allImages.length > 1 && (
            <div className="wp-gallery">
              <p className="wp-section-label">
                <span style={{width:20,height:1,background:'#8b5cf6',display:'inline-block'}} />
                Galerie
              </p>

              <div className="wp-gallery-main">
                <Image
                  src={allImages[activeImg]}
                  alt={`${project.title} ${activeImg+1}`}
                  width={1100}
                  height={700}
                  style={{width:'100%',height:'auto',display:'block',objectFit:'cover'}}
                />
                <button
                  onClick={() => setActiveImg(i => (i-1+allImages.length)%allImages.length)}
                  className="wp-nav-btn"
                  style={{left:'1rem'}}
                >←</button>
                <button
                  onClick={() => setActiveImg(i => (i+1)%allImages.length)}
                  className="wp-nav-btn"
                  style={{right:'1rem'}}
                >→</button>
                <div className="wp-counter">{activeImg+1} / {allImages.length}</div>
              </div>

              <div className="wp-thumbs">
                {allImages.map((img:string, i:number) => (
                  <div
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className="wp-thumb"
                    style={{border:`2px solid ${activeImg===i ? '#8b5cf6' : 'rgba(255,255,255,0.06)'}`}}
                  >
                    <Image src={img} alt="" width={80} height={60} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Single image */}
          {allImages.length === 1 && (
            <div className="wp-single-img">
              <Image src={allImages[0]} alt={project.title} width={1100} height={700} style={{width:'100%',height:'auto',display:'block'}} />
            </div>
          )}

          <div className="wp-footer">
            <Link href="/" className="wp-back-link">← Voir tous les projets</Link>
          </div>
        </div>
      </div>
    </>
  )
}
