"use server"

import { createClient } from "@/lib/supabase/server"
import { hashPassword } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function createUser(formData: FormData) {
  const email = formData.get("email") as string
  const username = formData.get("username") as string
  const password = formData.get("password") as string
  const fullName = formData.get("fullName") as string
  const role = (formData.get("role") as string) || "dealer"

  if (!email || !username || !password || !fullName) {
    return { error: "Todos los campos son requeridos" }
  }

  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres" }
  }

  const supabase = await createClient()

  const { data: existingUsername } = await supabase.from("profiles").select("id").eq("username", username).maybeSingle()

  if (existingUsername) {
    return { error: "El nombre de usuario ya existe" }
  }

  const { data: existingEmail } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle()

  if (existingEmail) {
    return { error: "El email ya está registrado" }
  }

  const hash = hashPassword(password)

  const { error } = await supabase.from("profiles").insert({
    email,
    username,
    full_name: fullName,
    password_hash: hash,
    role,
    is_active: true,
  })

  if (error) {
    console.error("Error creating user:", error)
    return { error: "Error al crear el usuario: " + error.message }
  }

  revalidatePath("/dashboard/users")
  return { success: true }
}

export async function updateUser(formData: FormData) {
  const id = formData.get("id") as string
  const email = formData.get("email") as string
  const username = formData.get("username") as string
  const fullName = formData.get("fullName") as string
  const role = formData.get("role") as string
  const isActive = formData.get("isActive") === "true"
  const newPassword = formData.get("newPassword") as string

  if (!id || !email || !username || !fullName || !role) {
    return { error: "Todos los campos son requeridos" }
  }

  const supabase = await createClient()

  const updateData: any = {
    email,
    username,
    full_name: fullName,
    role,
    is_active: isActive,
  }

  if (newPassword && newPassword.length >= 6) {
    updateData.password_hash = hashPassword(newPassword)
  }

  const { error } = await supabase.from("profiles").update(updateData).eq("id", id)

  if (error) {
    return { error: "Error al actualizar el usuario" }
  }

  revalidatePath("/dashboard/users")
  return { success: true }
}

export async function deleteUser(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("profiles").delete().eq("id", id)

  if (error) {
    return { error: "Error al eliminar el usuario" }
  }

  revalidatePath("/dashboard/users")
  return { success: true }
}

export async function toggleUserStatus(id: string, isActive: boolean) {
  const supabase = await createClient()

  const { error } = await supabase.from("profiles").update({ is_active: isActive }).eq("id", id)

  if (error) {
    return { error: "Error al actualizar el estado del usuario" }
  }

  revalidatePath("/dashboard/users")
  return { success: true }
}
