import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Package, ArrowRight } from "lucide-react"

async function getCategoriesWithCounts() {
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from("product_categories")
    .select("*")
    .order("sort_order", { ascending: true })

  if (!categories) return []

  const { data: products } = await supabase.from("products").select("category_id").eq("is_active", true)

  const counts: Record<string, number> = {}
  products?.forEach((p) => {
    if (p.category_id) {
      counts[p.category_id] = (counts[p.category_id] || 0) + 1
    }
  })

  return categories.map((cat) => ({
    ...cat,
    product_count: counts[cat.id] || 0,
  }))
}

export default async function PriceListsPage() {
  const categories = await getCategoriesWithCounts()

  const listGroups = [
    {
      title: "Lista 9500P - Equipos de Pivote",
      categories: categories.filter((c) => !c.code.startsWith("SPR_")),
    },
    {
      title: "Lista Sprinkler - Aspersión",
      categories: categories.filter((c) => c.code.startsWith("SPR_")),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Listas de Precios</h1>
        <p className="text-muted-foreground">Consulte los productos por categoría</p>
      </div>

      {listGroups.map((group) => (
        <div key={group.title} className="space-y-4">
          <h2 className="text-lg font-semibold">{group.title}</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {group.categories.map((category) => (
              <Card key={category.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <Link
                    href={`/dashboard/products?category=${category.id}`}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Package className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">{category.name_es}</h3>
                        <p className="text-sm text-muted-foreground">{category.product_count} productos</p>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}

      <Card className="bg-muted/50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Descuento Dealer Estándar</h3>
              <p className="text-sm text-muted-foreground">
                Aplicado automáticamente a todos los productos de la lista
              </p>
            </div>
            <Badge variant="secondary" className="text-lg px-4 py-1">
              25%
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
