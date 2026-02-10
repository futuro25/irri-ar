"use client"

import { useState, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { calculatePivot, generateQuoteNumber, type PivotConfig } from "@/lib/calculations/pivot"
import { computeQuote, createDefaultAdminInputs, createDefaultPricingParams } from "@/lib/calculations/quote-engine"
import { CATALOG_ITEMS } from "@/lib/calculations/catalog"
import { pivotConfigToInputsJson } from "@/lib/calculations/config-converter"
import { Loader2, Save, FileText } from "lucide-react"
import { SpanSelector } from "./span-selector"
import { CalculationsPanel } from "./calculations-panel"

interface QuoteBuilderProps {
  clients: Array<{ id: string; name: string; cuit: string | null }>
  products: Array<any>
  categories: Array<any>
  spanConfigs: Array<any>
  settings: Record<string, any>
}

interface QuoteItem {
  product_id: string
  part_number: string
  description: string
  category: string
  quantity: number
  list_price_usd: number
  discount_percent: number
}

export function QuoteBuilder({ clients, products, categories, spanConfigs, settings }: QuoteBuilderProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("config")

  // Quote header
  const [clientId, setClientId] = useState<string>("")
  const [quoteNumber] = useState(generateQuoteNumber())

  // Equipment configuration
  const [config, setConfig] = useState<PivotConfig>({
    equipmentType: "fixed",
    pyramidSize: "8-5/8",
    controlPanel: "FieldVISION",
    alignmentType: "long",
    sprinklerType: "I-Wob",
    wheelSize: "14.9x24",
    spans_8_5_8: [61.28, 61.28, 61.28],
    spans_6_5_8: [54.57],
    overhang: 13.4,
    applicationRate_mm: 6,
    operatingHours: 21,
  })

  // Quote items
  const [items, setItems] = useState<QuoteItem[]>([])

  // Calculate pivot specs
  const calculations = useMemo(() => calculatePivot(config), [config])

  // Default bank subsidy
  const defaultBankSubsidy = settings.bank_subsidy?.value || 1
  const [bankSubsidy, setBankSubsidy] = useState<number>(defaultBankSubsidy)

  // Get selected client
  const selectedClient = clients.find((c) => c.id === clientId)

  // Generate products automatically using quote engine
  const computedQuote = useMemo(() => {
    if (config.spans_8_5_8.length === 0 && config.spans_6_5_8.length === 0) {
      return null
    }

    const inputs = pivotConfigToInputsJson(
      config,
      selectedClient?.name || "",
      selectedClient?.cuit || "",
      bankSubsidy
    )

    const adminInputs = createDefaultAdminInputs()
    const pricingParams = createDefaultPricingParams()

    // Get pricing from settings if available
    if (settings.gross_margin?.value) {
      adminInputs.admin_margin_percent = settings.gross_margin.value
    }
    if (settings.dealer_discount?.value) {
      pricingParams.dealer_discount_percent = settings.dealer_discount.value
    }

    return computeQuote({
      inputs,
      admin: adminInputs,
      catalog: CATALOG_ITEMS,
      pricing: pricingParams,
    })
  }, [config, selectedClient, bankSubsidy, settings])

  // Update config
  const updateConfig = useCallback((updates: Partial<PivotConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }))
  }, [])

  // Add span
  const addSpan = useCallback((type: "8-5/8" | "6-5/8", length: number) => {
    setConfig((prev) => ({
      ...prev,
      [`spans_${type.replace("-", "_").replace("/", "")}`]:
        type === "8-5/8" ? [...prev.spans_8_5_8, length] : [...prev.spans_6_5_8, length],
    }))
  }, [])

  // Remove span
  const removeSpan = useCallback((type: "8-5/8" | "6-5/8", index: number) => {
    setConfig((prev) => ({
      ...prev,
      [`spans_${type.replace("-", "_").replace("/", "")}`]:
        type === "8-5/8"
          ? prev.spans_8_5_8.filter((_, i) => i !== index)
          : prev.spans_6_5_8.filter((_, i) => i !== index),
    }))
  }, [])

  // Add product to quote
  const addProduct = useCallback(
    (product: any) => {
      const existing = items.find((i) => i.product_id === product.id)
      if (existing) {
        setItems(items.map((i) => (i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i)))
      } else {
        setItems([
          ...items,
          {
            product_id: product.id,
            part_number: product.part_number,
            description: product.description_es,
            category: product.product_categories?.name_es || "",
            quantity: 1,
            list_price_usd: product.list_price_usd,
            discount_percent: 0,
          },
        ])
      }
    },
    [items],
  )

  // Update item quantity
  const updateItemQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.product_id !== productId))
    } else {
      setItems((prev) => prev.map((i) => (i.product_id === productId ? { ...i, quantity } : i)))
    }
  }, [])

  // Remove item
  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product_id !== productId))
  }, [])

  // Auto-generate products button handler
  const generateProducts = useCallback(() => {
    if (!computedQuote) return

    const allItems = [...computedQuote.items["9500p"], ...computedQuote.items.sprinkler]
    const newItems: QuoteItem[] = []

    allItems.forEach((item) => {
      // Try to find product in database by part number
      const dbProduct = products.find((p) => p.part_number === item.part_number)

      // Check if item already exists in manual items
      const existing = items.find((i) => i.part_number === item.part_number)

      if (existing) {
        // Update quantity if exists
        newItems.push({
          ...existing,
          quantity: existing.quantity + item.qty,
        })
      } else {
        newItems.push({
          product_id: dbProduct?.id || "",
          part_number: item.part_number,
          description: item.description,
          category: dbProduct?.product_categories?.name_es || "Equipo",
          quantity: item.qty,
          list_price_usd: item.unit_price,
          discount_percent: computedQuote.totals.dealer_discount_percent,
        })
      }
    })

    // Merge with existing items, avoiding duplicates
    const mergedItems = [...items]
    newItems.forEach((newItem) => {
      const existingIndex = mergedItems.findIndex((i) => i.part_number === newItem.part_number)
      if (existingIndex >= 0) {
        mergedItems[existingIndex] = newItem
      } else {
        mergedItems.push(newItem)
      }
    })

    setItems(mergedItems)
  }, [computedQuote, products, items])

  // Calculate totals - prefer computed quote if available, otherwise use manual items
  const totals = useMemo(() => {
    // If we have computed quote and no manual items, use computed totals
    if (computedQuote && items.length === 0) {
      const totalList = computedQuote.totals.list_price_9500p + computedQuote.totals.list_price_sprinkler
      const totalNet = computedQuote.totals.total_ex_factory_dealer_net
      const bankSubsidyAmount = computedQuote.totals.precio_equipo_nacionalizado - totalNet
      const totalWithSubsidy = computedQuote.totals.importe_total

      return {
        totalList,
        totalNet,
        bankSubsidyAmount,
        totalWithSubsidy,
        savings: totalList - totalNet,
      }
    }

    // Otherwise calculate from manual items
    let totalList = 0
    let totalNet = 0

    items.forEach((item) => {
      const extList = item.list_price_usd * item.quantity
      const extNet = extList * (1 - item.discount_percent / 100)
      totalList += extList
      totalNet += extNet
    })

    const bankSubsidyAmount = totalNet * (bankSubsidy / 100)
    const totalWithSubsidy = totalNet + bankSubsidyAmount

    return {
      totalList,
      totalNet,
      bankSubsidyAmount,
      totalWithSubsidy,
      savings: totalList - totalNet,
    }
  }, [items, bankSubsidy, computedQuote])

  // Save quote
  async function saveQuote() {
    if (!clientId) {
      alert("Por favor seleccione un cliente")
      return
    }

    setLoading(true)
    const supabase = createClient()

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Use computed quote totals if available, otherwise use manual totals
    const finalTotals = computedQuote && items.length === 0
      ? {
          subtotal_equipment_usd: computedQuote.totals.list_price_9500p,
          subtotal_sprinkler_usd: computedQuote.totals.list_price_sprinkler,
          total_list_usd: computedQuote.totals.list_price_9500p + computedQuote.totals.list_price_sprinkler,
          total_net_usd: computedQuote.totals.total_ex_factory_dealer_net,
          freight_usd: computedQuote.totals.flete_seguro,
          installation_usd: computedQuote.totals.armado,
          grand_total_usd: computedQuote.totals.importe_total,
        }
      : {
          subtotal_equipment_usd: totals.totalList,
          subtotal_sprinkler_usd: 0,
          total_list_usd: totals.totalList,
          total_net_usd: totals.totalNet,
          freight_usd: 0,
          installation_usd: 0,
          grand_total_usd: totals.totalWithSubsidy,
        }

    // Create quote
    const { data: quote, error: quoteError } = await supabase
      .from("quotes")
      .insert({
        quote_number: quoteNumber,
        user_id: user?.id || null,
        client_id: clientId,
        equipment_type: config.equipmentType,
        pyramid_size: config.pyramidSize,
        mobility_type: config.mobilityType || null,
        control_panel: config.controlPanel,
        telemetry: config.telemetry || null,
        alignment_type: config.alignmentType,
        sprinkler_type: config.sprinklerType,
        end_gun: config.endGun || null,
        wheel_size: config.wheelSize,
        connection_kit: config.connectionKit === "6" ? '6"' : config.connectionKit === "8" ? '8"' : null,
        total_length_m: calculations.totalLength_m,
        total_length_ft: calculations.totalLength_ft,
        area_under_structure_ha: calculations.areaUnderStructure_ha,
        area_under_gun_ha: calculations.areaUnderGun_ha,
        total_area_ha: calculations.totalArea_ha,
        flow_rate_m3h: calculations.flowRate_m3h,
        flow_rate_lps: calculations.flowRate_lps,
        flow_rate_gpm: calculations.flowRate_gpm,
        pressure_m: calculations.pressure_m,
        pressure_psi: calculations.pressure_psi,
        pressure_bar: calculations.pressure_bar,
        power_hp: calculations.power_hp,
        power_kw: calculations.power_kw,
        revolution_time_hours: calculations.revolutionTime_hours,
        application_rate_mm: config.applicationRate_mm,
        gross_margin: settings.gross_margin?.value || 37,
        bank_subsidy: bankSubsidy,
        additional_discount: 0,
        ...finalTotals,
        status: "draft",
      })
      .select()
      .single()

    if (quoteError || !quote) {
      console.error("Error creating quote:", quoteError)
      setLoading(false)
      return
    }

    // Create quote items
    if (items.length > 0) {
      const quoteItems = items.map((item, index) => ({
        quote_id: quote.id,
        product_id: item.product_id,
        category: item.category,
        part_number: item.part_number,
        description: item.description,
        quantity: item.quantity,
        list_price_usd: item.list_price_usd,
        discount_percent: item.discount_percent,
        net_price_usd: item.list_price_usd * (1 - item.discount_percent / 100),
        extended_list_usd: item.list_price_usd * item.quantity,
        extended_net_usd: item.list_price_usd * item.quantity * (1 - item.discount_percent / 100),
        sort_order: index,
      }))

      await supabase.from("quote_items").insert(quoteItems)
    }

    // Create quote spans
    const spans = [
      ...config.spans_8_5_8.map((length, i) => ({
        quote_id: quote.id,
        span_number: i + 1,
        span_type: "span",
        diameter: "8-5/8",
        length_m: length,
      })),
      ...config.spans_6_5_8.map((length, i) => ({
        quote_id: quote.id,
        span_number: config.spans_8_5_8.length + i + 1,
        span_type: "span",
        diameter: "6-5/8",
        length_m: length,
      })),
    ]

    if (config.overhang) {
      spans.push({
        quote_id: quote.id,
        span_number: spans.length + 1,
        span_type: "overhang",
        diameter: "5-9/16",
        length_m: config.overhang,
      })
    }

    if (spans.length > 0) {
      await supabase.from("quote_spans").insert(spans)
    }

    setLoading(false)
    router.push(`/dashboard/quotes/${quote.id}`)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* Header */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Nro. Cotización</Label>
                <Input value={quoteNumber} readOnly className="font-mono" />
              </div>
              <div className="space-y-2">
                <Label>Cliente *</Label>
                <Select value={clientId} onValueChange={setClientId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar cliente..." />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name} {client.cuit && `(${client.cuit})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Quebranto Banco/Subsidio (%)</Label>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={bankSubsidy}
                  onChange={(e) => setBankSubsidy(Number(e.target.value))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="config">Configuración</TabsTrigger>
            <TabsTrigger value="spans">Tramos</TabsTrigger>
          </TabsList>

          {/* Equipment Config Tab */}
          <TabsContent value="config" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Configuración del Equipo</CardTitle>
                <CardDescription>Configure el tipo de pivote y opciones principales</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Tipo de Equipo</Label>
                    <Select
                      value={config.equipmentType}
                      onValueChange={(v) => updateConfig({ equipmentType: v as "fixed" | "mobile" })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixed">Fijo</SelectItem>
                        <SelectItem value="mobile">Móvil</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Pirámide</Label>
                    <Select
                      value={config.pyramidSize}
                      onValueChange={(v) => updateConfig({ pyramidSize: v as "6-5/8" | "8-5/8" })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="8-5/8">8-5/8"</SelectItem>
                        <SelectItem value="6-5/8">6-5/8"</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {config.equipmentType === "mobile" && (
                    <div className="space-y-2">
                      <Label>Tipo Movilidad</Label>
                      <Select
                        value={config.mobilityType || "skids"}
                        onValueChange={(v) => updateConfig({ mobilityType: v as "skids" | "3W" | "4W" })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="skids">Patines</SelectItem>
                          <SelectItem value="3W">3 Ruedas</SelectItem>
                          <SelectItem value="4W">4 Ruedas</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Panel de Control</Label>
                    <Select
                      value={config.controlPanel}
                      onValueChange={(v) => updateConfig({ controlPanel: v as "500C" | "FieldVISION" | "712C" })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="500C">500C</SelectItem>
                        <SelectItem value="FieldVISION">FieldVISION</SelectItem>
                        <SelectItem value="712C">712C</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Telemetría</Label>
                    <Select
                      value={config.telemetry || "none"}
                      onValueChange={(v) => updateConfig({ telemetry: v === "none" ? undefined : (v as any) })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sin telemetría" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Sin telemetría</SelectItem>
                        <SelectItem value="GSM">FieldNET GSM</SelectItem>
                        <SelectItem value="Ethernet">FieldNET Ethernet</SelectItem>
                        <SelectItem value="PivotControl">Pivot Control GSM</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Alineación</Label>
                    <Select
                      value={config.alignmentType}
                      onValueChange={(v) => updateConfig({ alignmentType: v as "long" | "cable" })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="long">Larga Distancia</SelectItem>
                        <SelectItem value="cable">Por Cable</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Tipo de Aspersor</Label>
                    <Select
                      value={config.sprinklerType}
                      onValueChange={(v) =>
                        updateConfig({ sprinklerType: v as "I-Wob" | "KometTwister" | "LDN" | "R3030" })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="I-Wob">Senninger I-Wob</SelectItem>
                        <SelectItem value="KometTwister">Komet Twister</SelectItem>
                        <SelectItem value="LDN">Senninger LDN</SelectItem>
                        <SelectItem value="R3030">Nelson R3030</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Cañón de Punta</Label>
                    <Select
                      value={config.endGun || "none"}
                      onValueChange={(v) => updateConfig({ endGun: v === "none" ? undefined : (v as any) })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sin cañón" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Sin cañón</SelectItem>
                        <SelectItem value="Nelson75">Nelson 75</SelectItem>
                        <SelectItem value="Nelson100">Nelson 100</SelectItem>
                        <SelectItem value="Komet101">Komet 101</SelectItem>
                        <SelectItem value="SR100">SR100</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Medida de Rueda</Label>
                    <Select
                      value={config.wheelSize}
                      onValueChange={(v) => updateConfig({ wheelSize: v as "11.2x24" | "14.9x24" })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="14.9x24">14.9 x 24</SelectItem>
                        <SelectItem value="11.2x24">11.2 x 24</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Kit Conexión Flexible</Label>
                    <Select
                      value={config.connectionKit || "none"}
                      onValueChange={(v) => updateConfig({ connectionKit: v === "none" ? undefined : (v as any) })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sin kit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Sin kit</SelectItem>
                        <SelectItem value="6">6" ($1,400)</SelectItem>
                        <SelectItem value="8">8" ($1,600)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Dosis de Aplicación (mm/día)</Label>
                    <Input
                      type="number"
                      step="0.5"
                      min="3"
                      max="15"
                      value={config.applicationRate_mm}
                      onChange={(e) => updateConfig({ applicationRate_mm: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Horas de Operación (hrs/día)</Label>
                    <Input
                      type="number"
                      step="1"
                      min="12"
                      max="24"
                      value={config.operatingHours}
                      onChange={(e) => updateConfig({ operatingHours: Number(e.target.value) })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Spans Tab */}
          <TabsContent value="spans" className="space-y-4">
            <SpanSelector
              config={config}
              onAddSpan={addSpan}
              onRemoveSpan={removeSpan}
              onUpdateOverhang={(v) => updateConfig({ overhang: v })}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Sidebar - Calculations & Summary */}
      <div className="space-y-6">
        <CalculationsPanel calculations={calculations} config={config} />

        {/* Totals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Resumen
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Lista:</span>
              <span className="font-mono">
                ${totals.totalList.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal:</span>
              <span className="font-mono">
                ${totals.totalNet.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Quebranto Banco ({bankSubsidy}%):</span>
              <span className="font-mono text-amber-600">
                +${totals.bankSubsidyAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold">
              <span>Total USD:</span>
              <span className="font-mono text-lg">
                ${totals.totalWithSubsidy.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="space-y-2">
          <Button className="w-full" onClick={saveQuote} disabled={loading || !clientId}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Guardar Cotización
          </Button>
        </div>
      </div>
    </div>
  )
}
