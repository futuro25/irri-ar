"use server"

import { createClient } from "@/lib/supabase/server"
import { hashPassword, verifyPassword, createSession, destroySession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"

export async function login(formData: FormData) {
  const username = formData.get("username") as string
  const password = formData.get("password") as string

  if (!username || !password) {
    return { error: "Usuario y contraseña son requeridos" }
  }

  const supabase = await createClient()

  // Find user by username or email
  const { data: user, error } = await supabase
    .from("profiles")
    .select("*")
    .or(`username.eq.${username},email.eq.${username}`)
    .single()

  if (error || !user) {
    return { error: "Usuario no encontrado" }
  }

  // Check if user has a password set
  if (!user.password_hash) {
    // First login - set the default password
    if (password === "admin123" && user.role === "admin") {
      const hash = hashPassword(password)
      await supabase.from("profiles").update({ password_hash: hash }).eq("id", user.id)

      await createSession(user.id)
      redirect("/dashboard")
    }
    return { error: "Contraseña no configurada. Contacte al administrador." }
  }

  // Verify password
  if (!verifyPassword(password, user.password_hash)) {
    return { error: "Contraseña incorrecta" }
  }

  await createSession(user.id)
  redirect("/dashboard")
}

export async function logout() {
  await destroySession()
  revalidatePath("/", "layout")
  redirect("/login")
}

export async function register(formData: FormData) {
  const email = formData.get("email") as string
  const username = formData.get("username") as string
  const password = formData.get("password") as string
  const fullName = formData.get("fullName") as string

  if (!email || !username || !password || !fullName) {
    return { error: "Todos los campos son requeridos" }
  }

  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres" }
  }

  const supabase = await createClient()

  // Check if user already exists
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .or(`username.eq.${username},email.eq.${email}`)
    .single()

  if (existing) {
    return { error: "El usuario o email ya existe" }
  }

  const hash = hashPassword(password)

  const { error } = await supabase.from("profiles").insert({
    email,
    username,
    full_name: fullName,
    password_hash: hash,
    role: "user",
  })

  if (error) {
    return { error: "Error al crear el usuario" }
  }

  return { success: true, message: "Usuario creado. Ahora puede iniciar sesión." }
}

export async function changePassword(formData: FormData) {
  const currentPassword = formData.get("currentPassword") as string
  const newPassword = formData.get("newPassword") as string
  const userId = formData.get("userId") as string

  if (!currentPassword || !newPassword || !userId) {
    return { error: "Todos los campos son requeridos" }
  }

  if (newPassword.length < 6) {
    return { error: "La nueva contraseña debe tener al menos 6 caracteres" }
  }

  const supabase = await createClient()

  const { data: user } = await supabase.from("profiles").select("password_hash").eq("id", userId).single()

  if (!user || !verifyPassword(currentPassword, user.password_hash)) {
    return { error: "Contraseña actual incorrecta" }
  }

  const hash = hashPassword(newPassword)

  await supabase.from("profiles").update({ password_hash: hash }).eq("id", userId)

  return { success: true, message: "Contraseña actualizada correctamente" }
}
