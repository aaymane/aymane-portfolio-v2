'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Project } from '@/lib/types'

const CAT_COLOR: Record<string, string> = {
  'Direction Artistique': '#8b5cf6',
  'Motion Design':        '#06b6d4',
  'Photo':                '#f59e0b',
  'Identité Visuelle':    '#8b5cf6',
  'UI/UX':                '#06b6d4',
  'Développement':        '#10b981',
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading]  = useState(true)

  useEffect(() => {
    supabase.from('projects').select('*').eq('id', id).single()
      .then(({ data }) => { setProject(data); setLoading(false) })
  }, [id])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--muted)', fontFamily: 'Syne, sans-serif' }}>Chargement...</div>
      </div>
    )
  }

  if (!project) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
        <div style={{ color: 'var(--off)', fontFamily: 'Syne, sans-serif', fontSize: '1.2rem' }}>Projet introuvable</div>
        <Link href="/#work" style={{ color: 'var(--muted)', fontSize: '0.8rem', textDecoration: 'none' }}>← Retour aux projets</Link>
      </div>
    )
  }

  const accentColor = CAT_COLOR[project.category] || '#8b5cf6'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--off)' }}>

      {/* ── NAV ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1.25rem 3rem',
        background: 'rgba(4,4,10,0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        <Link href="/" style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1rem',
          background: 'linear-gradient(135deg,#a78bfa,#22d3ee)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          textDecoration: 'none',
        }}>
          AYMANE AMRI
        </Link>
        <Link href="/#work" style={{
          fontSize: '0.7rem', color: 'var(--muted)', textDecoration: 'none',
          border: '1px solid rgba(255,255,255,0.1)', borderRadius: '100px',
          padding: '0.4rem 1rem', transition: 'all 0.2s',
        }}>
          ← Tous les projets
        </Link>
      </nav>

      {/* ── HERO IMAGE ── */}
      <div style={{ paddingTop: '80px' }}>
        {project.cover_url ? (
          <div style={{ width: '100%', maxHeight: '520px', overflow: 'hidden' }}>
            <Image
              src={project.cover_url}
              alt={project.title}
              width={1400}
              height={520}
              style={{ width: '100%', height: '520px', objectFit: 'cover', display: 'block' }}
            />
          </div>
        ) : (
          <div style={{
            height: '420px',
            background: `linear-gradient(135deg, ${project.color}22, ${project.color}08)`,
            borderBottom: `1px solid ${project.color}33`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Syne, sans-serif', fontWeight: 800,
            fontSize: 'clamp(5rem, 15vw, 12rem)',
            color: project.color + '30',
          }}>
            {project.title.charAt(0)}
          </div>
        )}
      </div>

      {/* ── CONTENT ── */}
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '4rem 2rem 6rem' }}>

        {/* Header */}
        <div style={{ marginBottom: '3rem' }}>
          <div style={{
            display: 'inline-block',
            fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase',
            color: accentColor, border: `1px solid ${accentColor}44`,
            borderRadius: '100px', padding: '0.3rem 0.8rem', marginBottom: '1.25rem',
          }}>
            {project.category}
          </div>
          <h1 style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 800,
            fontSize: 'clamp(2.2rem, 6vw, 4rem)', lineHeight: 1.1,
            color: 'var(--off)', margin: 0,
          }}>
            {project.title}
          </h1>
          <div style={{ marginTop: '0.75rem', color: 'var(--muted)', fontSize: '0.8rem' }}>
            {project.year}
          </div>
        </div>

        {/* Description */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 280px', gap: '4rem', alignItems: 'start',
        }}>
          <div>
            <p style={{
              fontSize: '1rem', lineHeight: 1.9, color: 'rgba(237,237,245,0.75)',
              margin: 0,
            }}>
              {project.description}
            </p>

            {/* Tags */}
            {project.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '2rem' }}>
                {project.tags.map(t => (
                  <span key={t} style={{
                    fontSize: '0.65rem', padding: '0.3rem 0.8rem',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '100px', color: 'var(--muted)',
                  }}>
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar links */}
          <div style={{
            background: 'var(--bg2)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '16px', padding: '1.5rem',
            display: 'flex', flexDirection: 'column', gap: '0.75rem',
          }}>
            <div style={{ fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '0.5rem' }}>
              Liens
            </div>
            {project.github_url ? (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.6rem',
                  padding: '0.7rem 1rem', borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'var(--off)', textDecoration: 'none',
                  fontSize: '0.78rem', fontFamily: 'Syne, sans-serif', fontWeight: 600,
                  transition: 'all 0.2s',
                  background: 'rgba(255,255,255,0.03)',
                }}
              >
                <span style={{ fontSize: '1rem' }}>⌥</span> GitHub
              </a>
            ) : (
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)', padding: '0.5rem 0' }}>
                Pas de dépôt GitHub
              </div>
            )}
            {project.live_url ? (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.6rem',
                  padding: '0.7rem 1rem', borderRadius: '10px',
                  border: `1px solid ${accentColor}44`,
                  color: accentColor, textDecoration: 'none',
                  fontSize: '0.78rem', fontFamily: 'Syne, sans-serif', fontWeight: 600,
                  transition: 'all 0.2s',
                  background: `${accentColor}10`,
                }}
              >
                <span>↗</span> Live Demo
              </a>
            ) : (
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)', padding: '0.5rem 0' }}>
                Pas de démo en ligne
              </div>
            )}
          </div>
        </div>

        {/* Back button */}
        <div style={{ marginTop: '4rem', paddingTop: '2.5rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <Link href="/#work" style={{
            fontSize: '0.75rem', color: 'var(--muted)', textDecoration: 'none',
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            transition: 'color 0.2s',
          }}>
            ← Retour aux projets
          </Link>
        </div>
      </div>
    </div>
  )
}
