'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const links = [
  { label: 'About',  href: '#about'  },
  { label: 'Skills', href: '#skills' },
  { label: 'Work',   href: '#work'   },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [active,   setActive]   = useState('')

  useEffect(() => {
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
  }

  return (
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
        <Link href="/admin" className="nav-cta">Admin</Link>
      </div>
    </nav>
  )
}
