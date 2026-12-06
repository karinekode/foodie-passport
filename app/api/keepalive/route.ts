import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'

// Hit daily by the Vercel cron in vercel.json. A tiny query counts as
// activity, so the free Supabase project never idles long enough to pause.
export const dynamic = 'force-dynamic'

export async function GET() {
  const { error } = await supabase.from('places').select('id').limit(1)
  if (error) return NextResponse.json({ ok: false }, { status: 500 })
  return NextResponse.json({ ok: true })
}
