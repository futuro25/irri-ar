"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import { login } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Loader2, Shield, Store } from "lucide-react"
import { useLanguage } from "@/lib/i18n/context"

function SubmitButton() {
  const { pending } = useFormStatus()
  const { t } = useLanguage()

  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {t("common.loading")}
        </>
      ) : (
        t("auth.login.button")
      )}
    </Button>
  )
}

export function LoginForm() {
  const [error, setError] = useState<string | null>(null)
  const [quickLoading, setQuickLoading] = useState<string | null>(null)
  const { t } = useLanguage()

  async function handleSubmit(formData: FormData) {
    setError(null)
    const result = await login(formData)
    if (result?.error) {
      setError(result.error)
    }
  }

  async function quickLogin(username: string, password: string) {
    setError(null)
    setQuickLoading(username)
    const formData = new FormData()
    formData.append("username", username)
    formData.append("password", password)
    const result = await login(formData)
    if (result?.error) {
      setError(result.error)
      setQuickLoading(null)
    }
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold">{t("auth.login")}</CardTitle>
        <CardDescription>Ingrese sus credenciales para acceder al sistema</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 text-sm text-destructive bg-destructive/10 rounded-lg">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="username">{t("auth.username")}</Label>
            <Input
              id="username"
              name="username"
              type="text"
              placeholder="admin"
              required
              autoComplete="username"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              required
              autoComplete="current-password"
              className="h-11"
            />
          </div>

          <SubmitButton />
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">Acceso rápido</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={() => quickLogin("admin", "admin123")}
            disabled={quickLoading !== null}
            className="w-full"
          >
            {quickLoading === "admin" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Shield className="mr-2 h-4 w-4" />
            )}
            Admin
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={() => quickLogin("distri", "lalala")}
            disabled={quickLoading !== null}
            className="w-full"
          >
            {quickLoading === "distri" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Store className="mr-2 h-4 w-4" />
            )}
            Distribuidor
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
