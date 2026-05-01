'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const links = [
  { label: 'About',  href: '#about'  },
  { label: 'Skills', href: '#skills' },
  { label: 'Work',   href: '#work'   },
]

export default function Nav() {
  const [scrolled,  setScrolled]  = useState(false)
  const [active,    setActive]    = useState('')
  const [menuOpen,  setMenuOpen]  = useState(false)
  const [theme,     setTheme]     = useState<'dark'|'light'>('dark')

  useEffect(() => {
    const stored = localStorage.getItem('theme') as 'dark'|'light' | null
    if (stored) {
      setTheme(stored)
      document.documentElement.setAttribute('data-theme', stored)
    }
    const onScroll = () => {
      setScrolled(window.scrollY > 60)
      const sections = ['about','skills','work','contact']
      for (const id of sections) {
        const el = document.getElementById(id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= 120 && rect.bottom > 120) { setActive(id); break }
      }
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const goto = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.setAttribute('data-theme', next)
    localStorage.setItem('theme', next)
  }

  return (
    <>
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <Link href="/" className="nav-logo">AYMANE AMRI</Link>

        <div className="nav-links">
          {links.map(l => (
            <button
              key={l.label}
              className={`nav-link ${active === l.href.slice(1) ? 'active' : ''}`}
              onClick={() => goto(l.href.slice(1))}
            >{l.label}</button>
          ))}
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme" title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}>
            {theme === 'dark' ? '☀' : '☽'}
          </button>
          <Link href="/admin" className="nav-cta">Admin</Link>
        </div>

        <div className="nav-right-mobile">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? '☀' : '☽'}
          </button>
          <button
            className="nav-hamburger"
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Menu"
            aria-expanded={menuOpen}
          >
            <span className={menuOpen ? 'open' : ''} />
            <span className={menuOpen ? 'open' : ''} />
            <span className={menuOpen ? 'open' : ''} />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="nav-mobile">
          {links.map(l => (
            <button
              key={l.label}
              className="nav-mobile-link"
              onClick={() => goto(l.href.slice(1))}
            >{l.label}</button>
          ))}
          <Link href="/admin" className="nav-mobile-link" onClick={() => setMenuOpen(false)}>Admin</Link>
        </div>
      )}
    </>
  )
}
