import { createBrowserClient } from "@supabase/ssr"

let supabaseInstance: ReturnType<typeof createBrowserClient> | null = null
let supabaseInstanceOther: ReturnType<typeof createBrowserClient> | null = null

export function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.log("[v0] Supabase not connected, using mock data")
    return null
  }

  if (supabaseInstance) {
    return supabaseInstance
  }

  supabaseInstance = createBrowserClient(supabaseUrl, supabaseAnonKey)

  return supabaseInstance
}

// Optional: connect to a second Supabase project. Set these in your .env.local or hosting env:
// NEXT_PUBLIC_SUPABASE_URL_2 and NEXT_PUBLIC_SUPABASE_ANON_KEY_2
export function getSupabaseOther() {
  const supabaseUrl2 = process.env.NEXT_PUBLIC_SUPABASE_URL_2
  const supabaseAnonKey2 = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY_2

  if (!supabaseUrl2 || !supabaseAnonKey2) {
    return null
  }

  if (supabaseInstanceOther) {
    return supabaseInstanceOther
  }

  supabaseInstanceOther = createBrowserClient(supabaseUrl2, supabaseAnonKey2)

  return supabaseInstanceOther
}
