export type Category = 'Direction Artistique' | 'Motion Design' | 'Photo' | 'Identité Visuelle' | 'UI/UX' | 'Développement'

export interface Project {
  id: string
  title: string
  category: Category
  year: string
  description: string
  tags: string[]
  color: string
  cover_url: string | null
  github_url: string | null
  live_url: string | null
  order_index: number
  created_at: string
}

export interface Profile {
  id?: number
  name: string
  title: string
  bio: string
  email: string
  location: string
  instagram_url: string
  behance_url: string
  linkedin_url: string
  github_url: string
  updated_at?: string
}
