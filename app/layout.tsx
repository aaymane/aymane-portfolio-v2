import type { Metadata } from 'next'
import './globals.css'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://aymaneamri.com'
const SITE_NAME = 'Aymane Amri'
const TITLE = 'Aymane Amri — Art Director & Creative Developer'
const DESCRIPTION =
  'Portfolio officiel de Aymane Amri, Art Director et Creative Developer basé à Paris. Identités visuelles, motion design, interfaces digitales, développement web créatif.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  keywords: [
    'Aymane Amri',
    'Art Director',
    'Creative Developer',
    'Portfolio',
    'Paris',
    'Direction artistique',
    'Motion design',
    'UI UX design',
    'Développement web créatif',
    'Identité visuelle',
    'Three.js',
    'WebGL',
    'Next.js',
  ],
  authors: [{ name: 'Aymane Amri', url: SITE_URL }],
  creator: 'Aymane Amri',
  publisher: 'Aymane Amri',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' },
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1024,
        height: 1024,
        alt: 'Aymane Amri — Art Director & Creative Developer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [`${SITE_URL}/og-image.png`],
    creator: '@aymaneamri',
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Aymane Amri',
  url: SITE_URL,
  jobTitle: 'Art Director & Creative Developer',
  description: DESCRIPTION,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Paris',
    addressCountry: 'FR',
  },
  sameAs: [
    'https://instagram.com/aymane.amri',
    'https://behance.net/aymaneamri',
    'https://linkedin.com/in/aymaneamri',
    'https://github.com/aymaneamri',
  ],
  knowsAbout: [
    'Direction artistique',
    'Motion design',
    'UI/UX Design',
    'Développement web',
    'Three.js',
    'WebGL',
    'Identité visuelle',
    'Photographie',
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <script dangerouslySetInnerHTML={{__html:`
          try{var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-theme',t);}catch(e){}
        `}} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <link rel="canonical" href={SITE_URL} />
      </head>
      <body>{children}</body>
    </html>
  )
}
