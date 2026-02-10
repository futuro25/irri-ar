"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, Pencil, Download } from "lucide-react"
import { useLanguage } from "@/lib/i18n/context"

interface Product {
  id: string
  part_number: string
  description_es: string
  description_en: string | null
  list_price_usd: number
  dealer_discount: number
  category_id: string | null
  product_categories: {
    name_es: string
    name_en: string
    code: string
  } | null
}

interface Category {
  id: string
  code: string
  name_es: string
  name_en: string
}

interface ProductsTableProps {
  products: Product[]
  categories: Category[]
  isAdmin?: boolean
  initialCategory?: string
}

export function ProductsTable({ products, categories, isAdmin = false, initialCategory = "all" }: ProductsTableProps) {
  const { language } = useLanguage()
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory)

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        search === "" ||
        product.part_number.toLowerCase().includes(search.toLowerCase()) ||
        product.description_es.toLowerCase().includes(search.toLowerCase()) ||
        (product.description_en && product.description_en.toLowerCase().includes(search.toLowerCase()))

      const matchesCategory = selectedCategory === "all" || product.category_id === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [products, search, selectedCategory])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(price)
  }

  const exportToCSV = () => {
    const headers = ["Código", "Descripción", "Categoría", "Precio Lista", "Descuento", "Precio Neto"]
    const rows = filteredProducts.map((p) => [
      p.part_number,
      p.description_es.replace(/,/g, ";"),
      p.product_categories?.name_es || "",
      p.list_price_usd.toFixed(2),
      `${p.dealer_discount}%`,
      (p.list_price_usd * (1 - p.dealer_discount / 100)).toFixed(2),
    ])

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "lista-precios.csv"
    a.click()
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por código o descripción..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full sm:w-[250px]">
              <SelectValue placeholder="Todas las categorías" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {language === "es" ? cat.name_es : cat.name_en}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Código</TableHead>
                  <TableHead className="font-semibold">Descripción</TableHead>
                  <TableHead className="font-semibold">Categoría</TableHead>
                  <TableHead className="font-semibold text-right">Precio Lista</TableHead>
                  <TableHead className="font-semibold text-right">Desc. Dealer</TableHead>
                  <TableHead className="font-semibold text-right">Precio Neto</TableHead>
                  {isAdmin && <TableHead className="w-[80px]"></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={isAdmin ? 7 : 6} className="text-center py-8 text-muted-foreground">
                      No se encontraron productos
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.slice(0, 100).map((product) => {
                    const netPrice = product.list_price_usd * (1 - product.dealer_discount / 100)
                    return (
                      <TableRow key={product.id}>
                        <TableCell className="font-mono text-sm">{product.part_number}</TableCell>
                        <TableCell>
                          {language === "es"
                            ? product.description_es
                            : product.description_en || product.description_es}
                        </TableCell>
                        <TableCell>
                          {product.product_categories && (
                            <Badge variant="secondary" className="text-xs">
                              {language === "es"
                                ? product.product_categories.name_es
                                : product.product_categories.name_en}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono">{formatPrice(product.list_price_usd)}</TableCell>
                        <TableCell className="text-right">{product.dealer_discount}%</TableCell>
                        <TableCell className="text-right font-mono font-medium">{formatPrice(netPrice)}</TableCell>
                        {isAdmin && (
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => router.push(`/dashboard/products/${product.id}`)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
          {filteredProducts.length > 100 && (
            <div className="p-3 text-center text-sm text-muted-foreground bg-muted/30 border-t">
              Mostrando 100 de {filteredProducts.length} productos
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
