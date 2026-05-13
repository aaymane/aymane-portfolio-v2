'use client'
import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import Nav from '@/components/Nav'
import { supabase } from '@/lib/supabase'
import { Project, Profile } from '@/lib/types'

const HeroScene  = dynamic(() => import('@/components/HeroScene'),  { ssr: false })
const AboutScene = dynamic(() => import('@/components/AboutScene'), { ssr: false })

const SKILLS = [
  { num:'01', name:'UX/UI Design',           desc:'Création d\'interfaces modernes, fluides et pensées pour l\'utilisateur.', pct:90, color:'p', tools:['Figma','Framer','Prototyping','Design System'] },
  { num:'02', name:'Développement Web',      desc:'Développement de sites modernes alliant performance, esthétique et expérience interactive.', pct:88, color:'c', tools:['React','Next.js','GSAP','Three.js'] },
  { num:'03', name:'Photographie & Visuel',  desc:'Création de contenus visuels capables de renforcer une identité digitale forte.', pct:85, color:'y', tools:['Lightroom','Photoshop','Capture One'] },
  { num:'04', name:'Création Multimédia',    desc:'Conception d\'expériences digitales mêlant image, design et narration visuelle.', pct:82, color:'p', tools:['After Effects','Blender','Premiere'] },
]

const CAT_COLOR: Record<string, string> = {
  'Direction Artistique':'#8b5cf6',
  'Motion Design':'#06b6d4',
  'Photo':'#f59e0b',
  'Identité Visuelle':'#8b5cf6',
  'UI/UX':'#06b6d4',
  'Développement':'#10b981',
}

const DEMO_PROJECTS: Project[] = [
  { id:'1', title:'Noir Lumière', category:'Direction Artistique', year:'2024', description:'Campagne identitaire pour une maison de luxe parisienne. Direction artistique complète, shooting, print.', tags:['Luxe','Editorial','Print'], color:'#8b5cf6', cover_url:null, github_url:null, live_url:null, order_index:0, created_at:'' },
  { id:'2', title:'Pulse Festival', category:'Motion Design', year:'2024', description:'Identité visuelle et motion design pour un festival électronique. Brand film, affiches animées.', tags:['Motion','Music','Brand'], color:'#06b6d4', cover_url:null, github_url:null, live_url:null, order_index:1, created_at:'' },
  { id:'3', title:'Studio Miroir', category:'Identité Visuelle', year:'2023', description:'Système d\'identité complet pour un studio créatif parisien. Logo, charte, digital.', tags:['Logo','Charte','Digital'], color:'#10b981', cover_url:null, github_url:null, live_url:null, order_index:2, created_at:'' },
  { id:'4', title:'Objet Brut', category:'Photo', year:'2023', description:'Série photographique sur l\'artisanat contemporain. 40 pièces exposées à Paris.', tags:['Photo','Art','Expo'], color:'#f59e0b', cover_url:null, github_url:null, live_url:null, order_index:3, created_at:'' },
  { id:'5', title:'Ekho', category:'Direction Artistique', year:'2024', description:'Direction artistique pour une collection capsule streetwear. Lookbook, campagne digitale.', tags:['Fashion','DA','Streetwear'], color:'#ec4899', cover_url:null, github_url:null, live_url:null, order_index:4, created_at:'' },
  { id:'6', title:'Manifold', category:'Développement', year:'2024', description:'WebGL experience pour une agence créative. Shaders custom, animations 3D temps réel.', tags:['WebGL','Three.js','Creative Dev'], color:'#f97316', cover_url:null, github_url:null, live_url:null, order_index:5, created_at:'' },
]

export default function Home() {
  const [projects, setProjects] = useState<Project[]>(DEMO_PROJECTS)
  const [filter,   setFilter]   = useState('all')
  const [profile,  setProfile]  = useState<Profile | null>(null)
  const skillsRef = useRef<HTMLDivElement>(null)
  const [barsTriggered, setBarsTriggered] = useState(false)

  useEffect(() => {
    async function load() {
      const [{ data: proj }, { data: prof }] = await Promise.all([
        supabase.from('projects').select('*').order('order_index'),
        supabase.from('profile').select('*').single(),
      ])
      if (proj && proj.length > 0) setProjects(proj)
      if (prof) setProfile(prof)
    }
    load()
  }, [])

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) setBarsTriggered(true)
    }, { threshold: 0.2 })
    if (skillsRef.current) obs.observe(skillsRef.current)
    return () => obs.disconnect()
  }, [])

  const cats = ['all', ...Array.from(new Set(projects.map(p => p.category)))]
  const filtered = filter === 'all' ? projects : projects.filter(p => p.category === filter)

  return (
    <>
      <Nav />

      {/* ── HERO ── */}
      <section id="hero" style={{ height:'100vh', position:'relative', overflow:'hidden' }}>
        <HeroScene />
        <div className="hero-content">
          <div className="hero-eyebrow">
            <div className="eyebrow-dot" />
            <span className="eyebrow-text">Available for projects · Paris</span>
          </div>
          <h1 className="hero-title">
            <span className="solid">AYMANE</span>
            <span className="grad">AMRI</span>
          </h1>
          <div className="hero-role-wrap">
            <span className="hero-role hi">Art Director</span>
            <span className="hero-role hi">Creative Developer</span>
            <span className="hero-role">Brand Identity</span>
            <span className="hero-role">Motion Design</span>
            <span className="hero-role">UI/UX</span>
          </div>
          <p className="hero-sub">
            Je crée des expériences visuelles et numériques à la frontière du design et du code. Deux disciplines, une vision.
          </p>
          <div className="hero-actions">
            <button className="btn-glow" onClick={() => document.getElementById('work')?.scrollIntoView({behavior:'smooth'})}>
              View work
            </button>
            <button className="btn-ghost-round" onClick={() => document.getElementById('contact')?.scrollIntoView({behavior:'smooth'})}>
              Let's talk
            </button>
          </div>
        </div>
        <div className="hero-scroll">
          <div className="scroll-bar" />
          Scroll
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" style={{ background:'var(--bg2)' }}>
        <div className="section-inner about-grid">
          <div>
            <p className="s-label">Who I am</p>
            <h2 className="s-title">Dev & Designer —<br />les deux à la fois.</h2>
            <p className="about-text">
              Je navigue entre deux mondes : la précision du code et la sensibilité du design. Cette dualité me permet de concevoir des projets de A à Z — de l'identité visuelle au produit digital — avec une vision globale rare.
            </p>
            <p className="about-text">
              Basé à Paris, je collabore avec des agences, studios et marques qui cherchent à se distinguer par une créativité sans compromis. Chaque projet est une opportunité de repousser les limites de ce qui est possible.
            </p>
            <div className="about-stats">
              <div className="astat"><div className="astat-n">3+</div><div className="astat-l">Ans d'expérience</div></div>
              <div className="astat"><div className="astat-n">40+</div><div className="astat-l">Projets livrés</div></div>
              <div className="astat"><div className="astat-n">2en1</div><div className="astat-l">Profil unique</div></div>
            </div>
          </div>
          <div className="about-3d">
            <AboutScene />
          </div>
        </div>
      </section>

      {/* ── SKILLS ── */}
      <section id="skills" ref={skillsRef}>
        <div className="section-inner">
          <div className="skills-layout">
            <div className="skills-sticky">
              <p className="s-label">Expertise</p>
              <h2 className="s-title">Skills &<br />Tools</h2>
              <p className="s-sub" style={{marginTop:'1rem'}}>
                Un profil hybride qui maîtrise tout le spectre créatif, du concept à la réalisation.
              </p>
            </div>
            <div className="skills-grid">
              {SKILLS.map(s => (
                <div key={s.num} className={`skill-card sc-${s.color}`}>
                  <div className="skill-num">{s.num}</div>
                  <div className="skill-name">{s.name}</div>
                  <div className="skill-desc">{s.desc}</div>
                  <div className="skill-level">
                    <div className="level-track">
                      <div
                        className={`level-fill lf-${s.color}`}
                        style={{ width: barsTriggered ? `${s.pct}%` : '0%' }}
                      />
                    </div>
                    <span className="level-pct">{s.pct}%</span>
                  </div>
                  <div className="skill-tools">
                    {s.tools.map(t => <span key={t} className="stool">{t}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── WORK ── */}
      <section id="work" style={{ background:'var(--bg2)' }}>
        <div className="section-inner">
          <div className="work-intro">
            <div>
              <p className="s-label">Portfolio</p>
              <h2 className="s-title">Selected Work</h2>
            </div>
            <div className="work-filters">
              {cats.map(c => (
                <button
                  key={c}
                  className={`wf-btn ${filter === c ? 'on' : ''}`}
                  onClick={() => setFilter(c)}
                >
                  {c === 'all' ? 'Tout' : c}
                </button>
              ))}
            </div>
          </div>

          <div className="work-grid">
            {filtered.map((p) => (
              <div key={p.id} className="work-item">
                {p.cover_url ? (
                  <Image src={p.cover_url} alt={p.title} width={600} height={220} className="work-img" style={{objectFit:'cover', height:220}} />
                ) : (
                  <div
                    className="work-img"
                    style={{
                      height: 220,
                      background: `linear-gradient(135deg, ${p.color}18, ${p.color}08)`,
                      borderBottom: `1px solid ${p.color}22`,
                      color: p.color,
                      fontSize: '4rem',
                    }}
                  >
                    {p.title.charAt(0)}
                  </div>
                )}
                <div className="work-body">
                  <p className="work-cat" style={{ color: CAT_COLOR[p.category] || '#8b5cf6' }}>
                    {p.category}
                  </p>
                  <p className="work-title">{p.title}</p>
                  <p className="work-desc">{p.description}</p>
                  <div className="work-footer">
                    <span className="work-year">{p.year}</span>
                    <div className="work-tags">
                      {p.tags.slice(0, 3).map(t => <span key={t} className="wtag">{t}</span>)}
                    </div>
                  </div>
                  <div className="work-actions">
                    {p.github_url && (
                      <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="wact-btn wact-gh">
                        GitHub
                      </a>
                    )}
                    {p.live_url && (
                      <a href={p.live_url} target="_blank" rel="noopener noreferrer" className="wact-btn wact-live">
                        Live Demo ↗
                      </a>
                    )}
                    <Link href={`/work/${p.id}`} className="wact-btn wact-detail">
                      Voir le projet →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact">
        <div className="contact-inner">
          <div>
            <p className="s-label">Contact</p>
            <h2 className="contact-big">
              Let's build<br />
              <span className="g">something</span><br />
              remarkable.
            </h2>
            <p style={{ color:'var(--muted)', fontSize:'0.9rem', lineHeight:1.8, marginTop:'1.5rem', maxWidth:'380px' }}>
              Tu as un projet en tête ? Je suis disponible pour des collaborations, missions freelance et projets créatifs ambitieux.
            </p>
            <div style={{ display:'flex', gap:'0.75rem', marginTop:'2rem', flexWrap:'wrap' }}>
              {[
                { label: 'Instagram', url: profile?.instagram_url },
                { label: 'Behance',   url: profile?.behance_url },
                { label: 'LinkedIn',  url: profile?.linkedin_url },
                { label: 'GitHub',    url: profile?.github_url },
              ].filter(s => s.url).map(s => (
                <a
                  key={s.label}
                  href={s.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost-round"
                  style={{ fontSize:'0.65rem', padding:'0.5rem 1.2rem', textDecoration:'none' }}
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
          <form className="contact-form" onSubmit={e => { e.preventDefault(); alert('Message envoyé ! (connecte un service email)') }}>
            <input className="cf-input" placeholder="Ton nom" required />
            <input className="cf-input" type="email" placeholder="Ton email" required />
            <input className="cf-input" placeholder="Sujet" />
            <textarea className="cf-input" placeholder="Ton message..." rows={5} required />
            <button type="submit" className="btn-glow" style={{ alignSelf:'flex-start' }}>
              Envoyer →
            </button>
          </form>
        </div>
      </section>

      <footer>
        <span className="footer-logo">AYMANE AMRI</span>
        <div className="footer-links">
          <button className="footer-link" onClick={() => document.getElementById('about')?.scrollIntoView({behavior:'smooth'})}>About</button>
          <button className="footer-link" onClick={() => document.getElementById('work')?.scrollIntoView({behavior:'smooth'})}>Work</button>
          <Link href="/admin" className="footer-link">Admin</Link>
        </div>
        <span className="footer-copy">© 2024 Aymane Amri — Art Director & Creative Dev</span>
      </footer>
    </>
  )
}
