import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

// Helper to get env var with better error messages
function getEnvVar(name: string): string {
  const value = process.env[name]
  if (!value) {
    // Check all possible env var names
    const allEnvKeys = Object.keys(process.env).filter((key) => key.includes("SUPABASE"))
    console.error(`[Supabase] Environment variable ${name} not found`)
    console.error(`[Supabase] Available SUPABASE env vars:`, allEnvKeys)
    console.error(`[Supabase] Make sure your .env.local file contains:`)
    console.error(`[Supabase]   ${name}=your_value_here`)
    console.error(`[Supabase] File should be at: ${process.cwd()}/.env.local`)
  }
  return value || ""
}

export async function createClient() {
  // Read environment variables at runtime (Next.js loads .env files automatically)
  const supabaseUrl = getEnvVar("NEXT_PUBLIC_SUPABASE_URL")
  const supabaseAnonKey = getEnvVar("NEXT_PUBLIC_SUPABASE_ANON_KEY")

  if (!supabaseUrl || !supabaseAnonKey) {
    const missing = []
    if (!supabaseUrl) missing.push("NEXT_PUBLIC_SUPABASE_URL")
    if (!supabaseAnonKey) missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY")

    const errorMsg = `Missing Supabase environment variables: ${missing.join(", ")}.\n\n` +
      `Please ensure you have a .env.local file in the project root (${process.cwd()}) with:\n` +
      `NEXT_PUBLIC_SUPABASE_URL=your_supabase_url\n` +
      `NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key\n\n` +
      `After creating/updating .env.local, restart your Next.js dev server.`

    console.error("[Supabase]", errorMsg)
    throw new Error(errorMsg)
  }

  const cookieStore = await cookies()

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // The `setAll` method was called from a Server Component.
        }
      },
    },
  })
}
