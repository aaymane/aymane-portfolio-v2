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
