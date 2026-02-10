import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { ClientsList } from "@/components/clients/clients-list"

async function getClients(userId: string, isAdmin: boolean, dealerId?: string) {
  const supabase = await createClient()

  let query = supabase.from("clients").select("*").order("name", { ascending: true })

  // Si hay un dealerId, filtrar por ese distribuidor
  if (dealerId) {
    query = query.eq("created_by", dealerId)
  } else if (!isAdmin) {
    // Si no es admin y no hay dealerId, filtrar por el usuario actual
    query = query.eq("created_by", userId)
  }

  const { data } = await query
  return data || []
}

async function getDealerName(dealerId: string) {
  const supabase = await createClient()
  const { data } = await supabase.from("profiles").select("full_name, company_name").eq("id", dealerId).single()
  return data
}

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ dealer?: string }>
}) {
  const currentUser = await getCurrentUser()

  if (!currentUser) {
    return null
  }

  const params = await searchParams
  const dealerId = params.dealer
  const isAdmin = currentUser.role === "admin"
  const clients = await getClients(currentUser.id, isAdmin, dealerId)

  let dealerName: string | null = null
  if (dealerId && isAdmin) {
    const dealer = await getDealerName(dealerId)
    dealerName = dealer?.full_name || dealer?.company_name || null
  }

  return <ClientsList clients={clients} isAdmin={isAdmin} dealerId={dealerId} dealerName={dealerName} />
}
