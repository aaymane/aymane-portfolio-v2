import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Aymane Amri — Art Director & Creative Developer',
  description: 'Portfolio de direction artistique et développement créatif. Identités visuelles, motion design, interfaces digitales.',
  openGraph: {
    title: 'Aymane Amri — Art Director & Creative Developer',
    description: 'Where design meets code.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <script dangerouslySetInnerHTML={{__html:`
          try{var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-theme',t);}catch(e){}
        `}} />
      </head>
      <body>{children}</body>
    </html>
  )
}
