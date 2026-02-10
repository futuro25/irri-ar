import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { ProductsTable } from "@/components/products/products-table"

async function getProducts(category?: string) {
  const supabase = await createClient()
  let query = supabase
    .from("products")
    .select("*, product_categories(name_es, name_en, code)")
    .eq("is_active", true)
    .order("part_number", { ascending: true })

  if (category && category !== "all") {
    query = query.eq("category_id", category)
  }

  const { data } = await query
  return data || []
}

async function getCategories() {
  const supabase = await createClient()
  const { data } = await supabase.from("product_categories").select("*").order("sort_order", { ascending: true })
  return data || []
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const params = await searchParams
  const categoryFilter = params.category || "all"

  const [products, categories, user] = await Promise.all([
    getProducts(categoryFilter),
    getCategories(),
    getCurrentUser(),
  ])

  const isAdmin = user?.role === "admin"

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Productos</h1>
        <p className="text-muted-foreground">Catálogo de productos y precios lista</p>
      </div>

      <ProductsTable products={products} categories={categories} isAdmin={isAdmin} initialCategory={categoryFilter} />
    </div>
  )
}
