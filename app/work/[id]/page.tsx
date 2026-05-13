import { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'
import ProjectDetail from '@/components/ProjectDetail'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://aymaneamri.com'

async function getProject(id: string) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const { data } = await supabase.from('projects').select('*').eq('id', id).single()
  return data
}

export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  const project = await getProject(params.id)

  if (!project) {
    return { title: 'Projet — Aymane Amri' }
  }

  const title = `${project.title} — Aymane Amri`
  const description = project.description
    ? `${project.description} — Projet de direction artistique et développement créatif par Aymane Amri.`
    : `Projet ${project.category} par Aymane Amri, Art Director & Creative Developer basé à Paris.`
  const url = `${SITE_URL}/work/${project.id}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      authors: ['Aymane Amri'],
      images: project.cover_url
        ? [{ url: project.cover_url, width: 1200, height: 630, alt: project.title }]
        : [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: 'Aymane Amri' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: project.cover_url ? [project.cover_url] : [`${SITE_URL}/og-image.png`],
    },
  }
}

export default function ProjectPage() {
  return <ProjectDetail />
}
