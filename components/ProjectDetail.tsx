'use client'
import { useEffect, useState, useRef } from 'react'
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

export default function ProjectDetail() {
  const { id } = useParams()
  const router = useRouter()
  const [project, setProject]     = useState<any>(null)
  const [activeImg, setActiveImg] = useState(0)
  const [loading, setLoading]     = useState(true)

  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const touchStartX = useRef(0)
  const dragRef     = useRef(0)

  useEffect(() => {
    supabase.from('projects').select('*').eq('id', id).single()
      .then(({ data }) => { setProject(data); setLoading(false) })
  }, [id])

  const prev = (total: number) => setActiveImg(i => (i - 1 + total) % total)
  const next = (total: number) => setActiveImg(i => (i + 1) % total)

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    dragRef.current = 0
    setIsDragging(true)
  }

  const onTouchMove = (e: React.TouchEvent, total: number) => {
    const diff = e.touches[0].clientX - touchStartX.current
    dragRef.current = diff
    const atEdge = (activeImg === 0 && diff > 0) || (activeImg === total - 1 && diff < 0)
    setDragOffset(atEdge ? diff * 0.25 : diff)
  }

  const onTouchEnd = (_e: React.TouchEvent, total: number) => {
    setIsDragging(false)
    setDragOffset(0)
    if (Math.abs(dragRef.current) > 45) {
      dragRef.current < 0 ? next(total) : prev(total)
    }
  }

  if (loading) return <div className="wp-loading">Chargement...</div>
  if (!project) return (
    <div className="wp-loading">
      Projet introuvable. <Link href="/" style={{ color: '#8b5cf6', marginLeft: '0.5rem' }}>Retour</Link>
    </div>
  )

  const allImages = [
    ...(project.cover_url ? [project.cover_url] : []),
    ...(project.images || []),
  ].filter(Boolean)

  const accentColor = CAT_COLOR[project.category] || '#8b5cf6'

  return (
    <>
      <style>{`
        .wp-loading {
          min-height: 100vh; background: #04040a;
          display: flex; align-items: center; justify-content: center;
          color: #5a5a78; font-family: Inter, sans-serif; font-style: italic;
        }
        .wp-page {
          min-height: 100vh; background: #04040a;
          font-family: Inter, sans-serif; color: #ededf5; overflow-x: hidden;
        }
        .wp-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          display: flex; justify-content: space-between; align-items: center;
          padding: 1.5rem 3rem;
          background: rgba(4,4,10,0.9); backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          box-sizing: border-box;
        }
        .wp-nav-logo {
          font-family: Syne, sans-serif; font-weight: 800; font-size: 1rem;
          background: linear-gradient(135deg, #a78bfa, #22d3ee);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          text-decoration: none;
        }
        .wp-back-btn {
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          color: #ededf5; padding: 0.5rem 1.2rem; border-radius: 100px;
          font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase;
          cursor: pointer; font-family: Inter, sans-serif; white-space: nowrap;
        }
        .wp-hero {
          height: 100svh; min-height: 500px;
          position: relative; overflow: hidden;
          background: #07070f;
        }
        .wp-hero-overlay {
          position: absolute; inset: 0; z-index: 1;
          background: linear-gradient(to bottom, transparent 35%, rgba(4,4,10,0.97) 100%);
        }
        .wp-hero-placeholder {
          width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
          font-family: Syne, sans-serif; font-size: 8rem; font-weight: 800;
        }
        .wp-hero-info {
          position: absolute; bottom: 3rem; left: 3rem; right: 3rem; z-index: 2;
        }
        .wp-hero-cat {
          font-size: 0.65rem; letter-spacing: 0.2em; text-transform: uppercase;
          margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem;
        }
        .wp-hero-title {
          font-family: Syne, sans-serif; font-size: clamp(2rem, 7vw, 5rem);
          font-weight: 800; line-height: 0.95; letter-spacing: -0.04em;
          margin-bottom: 1rem; word-break: break-word;
        }
        .wp-hero-meta { display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center; }
        .wp-meta-pill {
          font-size: 0.72rem; color: #5a5a78;
          padding: 0.3rem 0.8rem; border: 1px solid rgba(255,255,255,0.08);
          border-radius: 100px; white-space: nowrap;
        }
        .wp-hero-mobile-img { display: none; width: 100%; position: relative; }
        .wp-hero-desktop-img { display: contents; }
        .wp-content {
          max-width: 1100px; margin: 0 auto;
          padding: 5rem 3rem; box-sizing: border-box;
        }
        .wp-section-label {
          font-size: 0.6rem; letter-spacing: 0.2em; text-transform: uppercase;
          color: #8b5cf6; margin-bottom: 1.5rem;
          display: flex; align-items: center; gap: 0.5rem;
        }
        .wp-desc-grid {
          display: grid; grid-template-columns: 1fr 2fr;
          gap: 4rem; margin-bottom: 5rem; align-items: start;
        }
        .wp-links { display: flex; flex-direction: column; gap: 0.75rem; }
        .wp-link-btn {
          display: inline-flex; align-items: center; gap: 0.5rem;
          font-size: 0.72rem; text-decoration: none;
          padding: 0.5rem 1rem; border-radius: 100px; width: fit-content;
        }
        .wp-link-gh   { color: #8b5cf6; border: 1px solid rgba(139,92,246,0.3); }
        .wp-link-live { color: #06b6d4; border: 1px solid rgba(6,182,212,0.3); }
        .wp-desc-text {
          font-size: 1.05rem; color: #9090aa;
          line-height: 1.9; font-weight: 300; font-style: italic;
        }
        .wp-carousel-wrap { margin-bottom: 5rem; }
        .wp-carousel {
          position: relative; width: 100%;
          aspect-ratio: 16/9;
          border-radius: 16px; overflow: hidden;
          background: #07070f;
          border: 1px solid rgba(255,255,255,0.06);
          user-select: none; cursor: grab; touch-action: pan-y;
        }
        .wp-carousel:active { cursor: grabbing; }
        .wp-carousel-track { display: flex; width: 100%; height: 100%; will-change: transform; }
        .wp-carousel-track.snap { transition: transform 0.42s cubic-bezier(0.25, 1, 0.5, 1); }
        .wp-carousel-slide { position: relative; width: 100%; height: 100%; flex-shrink: 0; flex-grow: 0; }
        .wp-carousel-btn {
          position: absolute; top: 50%; transform: translateY(-50%);
          background: rgba(4,4,10,0.65); backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.14);
          color: #ededf5; width: 48px; height: 48px;
          border-radius: 50%; cursor: pointer;
          font-size: 1.5rem; line-height: 1;
          display: flex; align-items: center; justify-content: center;
          z-index: 4; transition: background 0.2s, border-color 0.2s;
        }
        .wp-carousel-btn:hover { background: rgba(109,40,217,0.55); border-color: rgba(139,92,246,0.5); }
        .wp-carousel-prev { left: 1.25rem; }
        .wp-carousel-next { right: 1.25rem; }
        .wp-carousel-dots {
          position: absolute; bottom: 1rem; left: 50%; transform: translateX(-50%);
          display: flex; gap: 5px; z-index: 4; align-items: center;
        }
        .wp-dot {
          height: 6px; border-radius: 100px;
          background: rgba(255,255,255,0.32);
          border: none; cursor: pointer; padding: 0;
          transition: width 0.28s cubic-bezier(0.25,1,0.5,1), background 0.28s;
          width: 6px; flex-shrink: 0;
        }
        .wp-dot.active { width: 22px; background: #fff; }
        .wp-carousel-counter {
          position: absolute; top: 1rem; right: 1rem;
          background: rgba(4,4,10,0.65); backdrop-filter: blur(8px);
          padding: 0.28rem 0.75rem; border-radius: 100px;
          font-size: 0.62rem; color: #7070a0; z-index: 4; letter-spacing: 0.05em;
        }
        .wp-thumbs { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.75rem; }
        .wp-thumb {
          width: 72px; height: 54px; border-radius: 8px; overflow: hidden;
          cursor: pointer; transition: border-color 0.2s, opacity 0.2s;
          flex-shrink: 0; opacity: 0.5; position: relative;
        }
        .wp-thumb.active { opacity: 1; }
        .wp-thumb:hover  { opacity: 0.8; }
        .wp-single-img {
          border-radius: 16px; overflow: hidden;
          border: 1px solid rgba(255,255,255,0.05);
          margin-bottom: 5rem; background: #07070f;
          aspect-ratio: 16/9; position: relative;
        }
        .wp-footer { text-align: center; padding-top: 3rem; border-top: 1px solid rgba(255,255,255,0.05); }
        .wp-back-link {
          display: inline-flex; align-items: center; gap: 0.75rem;
          font-size: 0.72rem; letter-spacing: 0.12em; text-transform: uppercase;
          color: #5a5a78; text-decoration: none; transition: color 0.2s;
        }
        .wp-back-link:hover { color: #ededf5; }

        @media (max-width: 768px) {
          .wp-nav { padding: 1.25rem 1.5rem; }
          .wp-hero { height: auto; min-height: unset; display: flex; flex-direction: column; }
          .wp-hero-desktop-img { display: none; }
          .wp-hero-mobile-img  { display: block; }
          .wp-hero-overlay { background: linear-gradient(to bottom, transparent 50%, rgba(4,4,10,0.92) 100%); }
          .wp-hero-info { position: relative; bottom: auto; left: auto; right: auto; padding: 1.5rem; background: #04040a; }
          .wp-content { padding: 3rem 1.5rem; }
          .wp-desc-grid { grid-template-columns: 1fr; gap: 2rem; margin-bottom: 3rem; }
          .wp-carousel-wrap { margin-bottom: 3rem; }
          .wp-single-img { margin-bottom: 3rem; aspect-ratio: 4/3; }
          .wp-carousel { aspect-ratio: 4/3; cursor: default; touch-action: pan-y; }
          .wp-carousel-btn { display: none; }
          .wp-thumb { width: 60px; height: 45px; }
        }
        @media (max-width: 480px) {
          .wp-nav { padding: 1rem 1.25rem; }
          .wp-nav-logo { font-size: 0.85rem; }
          .wp-back-btn { padding: 0.4rem 0.9rem; font-size: 0.65rem; }
          .wp-content { padding: 2.5rem 1.25rem; }
          .wp-hero-info { padding: 1.25rem; }
          .wp-desc-text { font-size: 0.92rem; }
          .wp-carousel { aspect-ratio: 1/1; border-radius: 0; border-left: none; border-right: none; }
          .wp-single-img { aspect-ratio: 1/1; border-radius: 0; }
          .wp-thumb { width: 52px; height: 52px; border-radius: 6px; }
          .wp-hero-meta { gap: 0.5rem; }
          .wp-meta-pill { font-size: 0.65rem; padding: 0.25rem 0.6rem; }
          .wp-thumbs { gap: 0.35rem; }
          .wp-carousel-wrap { margin-bottom: 2.5rem; }
        }
        @media (max-width: 360px) {
          .wp-content { padding: 2rem 1rem; }
          .wp-hero-info { padding: 1rem; }
          .wp-thumb { width: 44px; height: 44px; }
        }

        [data-theme="light"] .wp-loading {
          background: #f8f8ff; color: #5a5a78;
        }
        [data-theme="light"] .wp-page {
          background: #f8f8ff; color: #1a1a2e;
        }
        [data-theme="light"] .wp-nav {
          background: rgba(248,248,255,0.92);
          border-bottom-color: rgba(109,40,217,0.12);
        }
        [data-theme="light"] .wp-back-btn {
          background: rgba(0,0,0,0.04);
          border-color: rgba(0,0,0,0.12);
          color: #1a1a2e;
        }
        [data-theme="light"] .wp-hero { background: #eeeef8; }
        [data-theme="light"] .wp-hero-overlay {
          background: linear-gradient(to bottom, transparent 35%, rgba(248,248,255,0.97) 100%);
        }
        [data-theme="light"] .wp-hero-title { color: #1a1a2e; }
        [data-theme="light"] .wp-meta-pill {
          border-color: rgba(0,0,0,0.1); color: #5a5a78;
        }
        [data-theme="light"] .wp-desc-text { color: #5a5a78; }
        [data-theme="light"] .wp-carousel {
          background: #eeeef8; border-color: rgba(0,0,0,0.08);
        }
        [data-theme="light"] .wp-carousel-btn {
          background: rgba(248,248,255,0.85);
          border-color: rgba(0,0,0,0.12);
          color: #1a1a2e;
        }
        [data-theme="light"] .wp-carousel-btn:hover {
          background: rgba(109,40,217,0.15);
          border-color: rgba(139,92,246,0.4);
        }
        [data-theme="light"] .wp-carousel-counter {
          background: rgba(248,248,255,0.85); color: #7070a0;
        }
        [data-theme="light"] .wp-dot { background: rgba(0,0,0,0.2); }
        [data-theme="light"] .wp-dot.active { background: #1a1a2e; }
        [data-theme="light"] .wp-single-img {
          background: #eeeef8; border-color: rgba(0,0,0,0.06);
        }
        [data-theme="light"] .wp-footer { border-top-color: rgba(0,0,0,0.08); }
        [data-theme="light"] .wp-back-link { color: #5a5a78; }
        [data-theme="light"] .wp-back-link:hover { color: #1a1a2e; }

        @media (max-width: 768px) {
          [data-theme="light"] .wp-hero-overlay {
            background: linear-gradient(to bottom, transparent 50%, rgba(248,248,255,0.95) 100%);
          }
          [data-theme="light"] .wp-hero-info { background: #f8f8ff; }
        }
      `}</style>

      <div className="wp-page">
        <nav className="wp-nav">
          <Link href="/" className="wp-nav-logo">AYMANE AMRI</Link>
          <button onClick={() => router.back()} className="wp-back-btn">← Retour</button>
        </nav>

        <div className="wp-hero">
          {allImages.length > 0 ? (<>
            <div className="wp-hero-desktop-img">
              <Image src={allImages[0]} alt={project.title} fill style={{ objectFit: 'cover' }} priority />
            </div>
            <div className="wp-hero-mobile-img">
              <Image
                src={allImages[0]}
                alt={project.title}
                width={800}
                height={600}
                style={{ width: '100%', height: 'auto', display: 'block' }}
                priority
              />
            </div>
          </>) : (
            <div
              className="wp-hero-placeholder"
              style={{ background: `linear-gradient(135deg,${project.color}18,${project.color}08)`, color: project.color + '22' }}
            >
              {project.title.charAt(0)}
            </div>
          )}

          <div className="wp-hero-overlay" />

          <div className="wp-hero-info">
            <p className="wp-hero-cat" style={{ color: accentColor }}>
              <span style={{ width: 20, height: 1, background: accentColor, display: 'inline-block', flexShrink: 0 }} />
              {project.category}
            </p>
            <h1 className="wp-hero-title">{project.title}</h1>
            <div className="wp-hero-meta">
              <span className="wp-meta-pill">{project.year}</span>
              {project.client && <span className="wp-meta-pill">Client : {project.client}</span>}
              {project.role   && <span className="wp-meta-pill">{project.role}</span>}
              {project.tags?.map((t: string) => (
                <span key={t} className="wp-meta-pill" style={{ fontSize: '0.65rem' }}>{t}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="wp-content">
          {project.description && (
            <div className="wp-desc-grid">
              <div>
                <p className="wp-section-label">
                  <span style={{ width: 20, height: 1, background: '#8b5cf6', display: 'inline-block' }} />
                  À propos
                </p>
                <div className="wp-links">
                  {project.github_url && (
                    <a href={project.github_url} target="_blank" rel="noreferrer" className="wp-link-btn wp-link-gh">GitHub →</a>
                  )}
                  {project.live_url && (
                    <a href={project.live_url} target="_blank" rel="noreferrer" className="wp-link-btn wp-link-live">Voir le live →</a>
                  )}
                </div>
              </div>
              <p className="wp-desc-text">{project.description}</p>
            </div>
          )}

          {allImages.length > 1 && (
            <div className="wp-carousel-wrap">
              <p className="wp-section-label">
                <span style={{ width: 20, height: 1, background: '#8b5cf6', display: 'inline-block' }} />
                Galerie
              </p>
              <div
                className="wp-carousel"
                onTouchStart={onTouchStart}
                onTouchMove={e => onTouchMove(e, allImages.length)}
                onTouchEnd={e => onTouchEnd(e, allImages.length)}
              >
                <div
                  className={`wp-carousel-track${isDragging ? '' : ' snap'}`}
                  style={{ transform: `translateX(calc(-${activeImg * 100}% + ${dragOffset}px))` }}
                >
                  {allImages.map((img: string, i: number) => (
                    <div key={i} className="wp-carousel-slide">
                      <Image
                        src={img}
                        alt={`${project.title} — vue ${i + 1}`}
                        fill
                        style={{ objectFit: 'cover' }}
                        priority={i === 0}
                      />
                    </div>
                  ))}
                </div>
                <button onClick={() => prev(allImages.length)} className="wp-carousel-btn wp-carousel-prev" aria-label="Précédent">‹</button>
                <button onClick={() => next(allImages.length)} className="wp-carousel-btn wp-carousel-next" aria-label="Suivant">›</button>
                <div className="wp-carousel-dots">
                  {allImages.map((_: string, i: number) => (
                    <button key={i} className={`wp-dot${activeImg === i ? ' active' : ''}`} onClick={() => setActiveImg(i)} aria-label={`Image ${i + 1}`} />
                  ))}
                </div>
                <div className="wp-carousel-counter">{activeImg + 1} / {allImages.length}</div>
              </div>
              <div className="wp-thumbs">
                {allImages.map((img: string, i: number) => (
                  <div
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`wp-thumb${activeImg === i ? ' active' : ''}`}
                    style={{ border: `2px solid ${activeImg === i ? accentColor : 'rgba(255,255,255,0.06)'}` }}
                  >
                    <Image src={img} alt={`Miniature ${i + 1}`} fill style={{ objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {allImages.length === 1 && (
            <div className="wp-single-img">
              <Image src={allImages[0]} alt={project.title} fill style={{ objectFit: 'cover' }} />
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
