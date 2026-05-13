import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function GET() {
  const { data, error } = await supabase
    .from('profile')
    .select('*')
    .single()

  if (error && error.code !== 'PGRST116') {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data ?? {})
}

export async function POST(req: Request) {
  const body = await req.json()

  const payload = {
    id: 1,
    name: body.name ?? '',
    title: body.title ?? '',
    bio: body.bio ?? '',
    email: body.email ?? '',
    location: body.location ?? '',
    instagram_url: body.instagram_url ?? '',
    behance_url: body.behance_url ?? '',
    linkedin_url: body.linkedin_url ?? '',
    github_url: body.github_url ?? '',
    updated_at: new Date().toISOString(),
  }

  const { data, error } = await supabase
    .from('profile')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}
