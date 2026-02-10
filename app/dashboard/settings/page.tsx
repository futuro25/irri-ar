import { createClient } from "@/lib/supabase/server"
import { SettingsForm } from "@/components/settings/settings-form"

async function getSettings() {
  const supabase = await createClient()
  const { data } = await supabase.from("settings").select("*")

  const settings: Record<string, any> = {}
  data?.forEach((s) => {
    settings[s.key] = s.value
  })

  return settings
}

export default async function SettingsPage() {
  const settings = await getSettings()

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Configuración</h1>
        <p className="text-muted-foreground">Ajustes generales del sistema</p>
      </div>

      <SettingsForm settings={settings} />
    </div>
  )
}
