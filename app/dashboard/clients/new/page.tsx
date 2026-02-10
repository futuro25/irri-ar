import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import { ClientForm } from "@/components/clients/client-form"

export const dynamic = "force-dynamic"

export default async function NewClientPage() {
  const currentUser = await getCurrentUser()

  if (!currentUser) {
    redirect("/login")
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Nuevo Cliente</h1>
        <p className="text-muted-foreground">Complete los datos del cliente</p>
      </div>

      <ClientForm currentUserId={currentUser.id} />
    </div>
  )
}
