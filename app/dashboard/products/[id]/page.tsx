import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { notFound } from "next/navigation"
import { ProductEditForm } from "@/components/products/product-edit-form"

async function getProduct(id: string) {
  const supabase = await createClient()
  const { data } = await supabase.from("products").select("*, product_categories(*)").eq("id", id).single()
  return data
}

async function getCategories() {
  const supabase = await createClient()
  const { data } = await supabase.from("product_categories").select("*").order("sort_order")
  return data || []
}

export default async function ProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await getCurrentUser()

  if (user?.role !== "admin") {
    notFound()
  }

  const [product, categories] = await Promise.all([getProduct(id), getCategories()])

  if (!product) {
    notFound()
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Editar Producto</h1>
        <p className="text-muted-foreground">Modificar datos y precio del producto</p>
      </div>

      <ProductEditForm product={product} categories={categories} />
    </div>
  )
}
