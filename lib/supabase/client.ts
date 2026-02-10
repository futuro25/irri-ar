import { createBrowserClient } from "@supabase/ssr"

let client: ReturnType<typeof createBrowserClient> | null = null

export function createClient() {
  if (client) return client

  // In Next.js, NEXT_PUBLIC_* variables are embedded at build time
  // They must be available when the app is built/started
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Validate that variables are not empty strings
  if (!supabaseUrl || supabaseUrl.trim() === "" || !supabaseAnonKey || supabaseAnonKey.trim() === "") {
    const missing = []
    if (!supabaseUrl || supabaseUrl.trim() === "") missing.push("NEXT_PUBLIC_SUPABASE_URL")
    if (!supabaseAnonKey || supabaseAnonKey.trim() === "") missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY")

    // Check if we're in browser to provide better error message
    const isBrowser = typeof window !== "undefined"
    
    const errorMsg = isBrowser
      ? `Missing Supabase environment variables: ${missing.join(", ")}.\n\n` +
        `This usually means:\n` +
        `1. The .env.local file is missing or incorrect\n` +
        `2. The Next.js dev server wasn't restarted after creating .env.local\n\n` +
        `Please:\n` +
        `1. Create/verify .env.local in the project root with:\n` +
        `   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co\n` +
        `   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key\n` +
        `2. Stop the dev server (Ctrl+C)\n` +
        `3. Restart it with: pnpm dev`
      : `Missing Supabase environment variables: ${missing.join(", ")}.\n\n` +
        `Please create a .env.local file in the project root with:\n` +
        `NEXT_PUBLIC_SUPABASE_URL=your_supabase_url\n` +
        `NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key\n\n` +
        `After creating/updating .env.local, restart your Next.js dev server.`

    console.error("[Supabase Client]", errorMsg)
    console.error("[Supabase Client] Current values:", {
      url: supabaseUrl ? `${supabaseUrl.substring(0, 20)}...` : "undefined",
      key: supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : "undefined",
    })

    throw new Error(errorMsg)
  }

  try {
    client = createBrowserClient(supabaseUrl, supabaseAnonKey)
    return client
  } catch (error) {
    console.error("[Supabase Client] Error creating client:", error)
    throw new Error(
      `Failed to create Supabase client. Please check your environment variables.\n` +
        `URL: ${supabaseUrl ? "Set" : "Missing"}\n` +
        `Key: ${supabaseAnonKey ? "Set" : "Missing"}`
    )
  }
}
