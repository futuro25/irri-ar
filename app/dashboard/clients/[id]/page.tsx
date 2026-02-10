import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import { ClientForm } from "@/components/clients/client-form"

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function getClient(id: string, userId: string, isAdmin: boolean) {
  const supabase = await createClient()

  let query = supabase.from("clients").select("*").eq("id", id)

  if (!isAdmin) {
    query = query.eq("created_by", userId)
  }

  const { data } = await query.single()
  return data
}

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  // If somehow we get "new" here, just show not found
  if (id === "new" || !UUID_REGEX.test(id)) {
    notFound()
  }

  const currentUser = await getCurrentUser()

  if (!currentUser) {
    redirect("/login")
  }

  const isAdmin = currentUser.role === "admin"
  const client = await getClient(id, currentUser.id, isAdmin)

  if (!client) {
    notFound()
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Editar Cliente</h1>
        <p className="text-muted-foreground">{client.name}</p>
      </div>

      <ClientForm client={client} currentUserId={currentUser.id} />
    </div>
  )
}
