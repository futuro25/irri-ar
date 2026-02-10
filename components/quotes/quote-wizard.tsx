"use client"

import type React from "react"
import { useState, useMemo, useEffect, useRef, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Info } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { calculatePivot, generateQuoteNumber, type PivotConfig } from "@/lib/calculations/pivot"
import { computeQuote, createDefaultAdminInputs, createDefaultPricingParams } from "@/lib/calculations/quote-engine"
import { CATALOG_ITEMS } from "@/lib/calculations/catalog"
import { pivotConfigToInputsJson } from "@/lib/calculations/config-converter"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { ArrowLeft, ArrowRight, Check, Loader2, Plus, Trash2, Maximize2, Minimize2 } from "lucide-react"

interface QuoteWizardProps {
  clients: Array<{ id: string; name: string; cuit: string | null }>
  products: Array<any>
  categories: Array<any>
  spanConfigs: Array<any>
  settings: Record<string, any>
  currentUserId: string
}

const STEPS = [
  { id: 1, title: "Cliente", description: "Seleccionar cliente" },
  { id: 2, title: "Tipo de Equipo", description: "Fijo o móvil" },
  { id: 3, title: "Estructura", description: "Pirámide y tramos" },
  { id: 4, title: "Control", description: "Panel y telemetría" },
  { id: 5, title: "Aspersión", description: "Tipo de aspersor" },
  { id: 6, title: "Opciones", description: "Ruedas y extras" },
  { id: 7, title: "Parámetros", description: "Aplicación y horas" },
  { id: 8, title: "Resumen", description: "Revisar y guardar" },
]

export function QuoteWizard({ clients: initialClients, products, categories, spanConfigs, settings, currentUserId }: QuoteWizardProps) {
  const searchParams = useSearchParams()
  const isRecotizing = searchParams.get("recotize") === "true"
  const recotizeConfig = isRecotizing && searchParams.get("config") ? JSON.parse(searchParams.get("config")!) : null
  const recotizeClientId = isRecotizing ? searchParams.get("clientId") || "" : ""
  const recotizeBankSubsidy = isRecotizing ? parseFloat(searchParams.get("bankSubsidy") || "1") : null

  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [quoteNumber] = useState(generateQuoteNumber())
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [zoomScale, setZoomScale] = useState(1)
  const wizardRef = useRef<HTMLDivElement>(null)

  // Client selection
  const [clientId, setClientId] = useState<string>(recotizeClientId)
  const [clients, setClients] = useState(initialClients)
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false)
  const [isCreatingClient, setIsCreatingClient] = useState(false)

  // Equipment configuration - initialize with recotize data if available
  const [config, setConfig] = useState<PivotConfig>(
    recotizeConfig || {
      equipmentType: "fixed",
      pyramidSize: "8-5/8",
      controlPanel: "FieldVISION",
      alignmentType: "long",
      sprinklerType: "I-Wob",
      wheelSize: "14.9x24",
      spans_8_5_8: [],
      spans_6_5_8: [],
      overhang: 0,
      applicationRate_mm: 6,
      operatingHours: 21,
    }
  )

  // Telemetry - initialize from config if recotizing, or "none" if not set
  const [telemetry, setTelemetry] = useState<string>(recotizeConfig?.telemetry || "none")

  // Quote items (kept for backward compatibility, but auto-generated items are used)
  const [items] = useState<
    Array<{
      product_id: string
      part_number: string
      description: string
      category: string
      quantity: number
      list_price_usd: number
      discount_percent: number
    }>
  >([])

  // Bank subsidy - use recotize value if available
  const defaultBankSubsidy = settings.bank_subsidy?.value || 1
  const [bankSubsidy, setBankSubsidy] = useState<number>(recotizeBankSubsidy ?? defaultBankSubsidy)

  // If recotizing, jump to step 7 (summary) after loading
  useEffect(() => {
    if (isRecotizing && recotizeConfig && config.spans_8_5_8.length + config.spans_6_5_8.length > 0) {
      // Auto-advance to summary step if we have valid config
      setCurrentStep(8)
    }
  }, [isRecotizing, recotizeConfig, config])

  // Calculate pivot specs
  const calculations = useMemo(() => calculatePivot(config), [config])

  // Get selected client for quote engine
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

  // Convert computed quote items to quote items format
  const autoGeneratedItems = useMemo(() => {
    if (!computedQuote) return []

    const allItems = [...computedQuote.items["9500p"], ...computedQuote.items.sprinkler]

    return allItems.map((item) => {
      // Try to find product in database by part number
      const dbProduct = products.find((p) => p.part_number === item.part_number)

      return {
        product_id: dbProduct?.id || "",
        part_number: item.part_number,
        description: item.description,
        category: dbProduct?.product_categories?.name_es || "Equipo",
        quantity: item.qty,
        list_price_usd: item.unit_price,
        discount_percent: computedQuote.totals.dealer_discount_percent,
      }
    })
  }, [computedQuote, products])

  // Calculate totals from computed quote
  const totals = useMemo(() => {
    if (computedQuote) {
      const totalList = computedQuote.totals.list_price_9500p + computedQuote.totals.list_price_sprinkler
      const totalNet = computedQuote.totals.total_ex_factory_dealer_net
      const bankSubsidyAmount = computedQuote.totals.precio_equipo_nacionalizado - totalNet
      const grandTotal = computedQuote.totals.importe_total

      return { totalList, totalNet, bankSubsidyAmount, grandTotal }
    }

    // Fallback to manual calculation if no computed quote
    let totalList = 0
    let totalNet = 0

    items.forEach((item) => {
      const extList = item.quantity * item.list_price_usd
      const extNet = extList * (1 - item.discount_percent / 100)
      totalList += extList
      totalNet += extNet
    })

    const bankSubsidyAmount = totalNet * (bankSubsidy / 100)
    const grandTotal = totalNet + bankSubsidyAmount

    return { totalList, totalNet, bankSubsidyAmount, grandTotal }
  }, [computedQuote, items, bankSubsidy])


  // Navigate steps
  const nextStep = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  // Calcular zoom para ajustar contenido a la pantalla
  const calculateZoom = useCallback(() => {
    if (!wizardRef.current || !isFullscreen) {
      setZoomScale(1)
      return
    }

    // Pequeño delay para asegurar que el DOM se haya actualizado
    setTimeout(() => {
      if (!wizardRef.current) return

      const wizardElement = wizardRef.current
      const wizardWidth = wizardElement.scrollWidth || wizardElement.offsetWidth
      const wizardHeight = wizardElement.scrollHeight || wizardElement.offsetHeight

      const availableWidth = window.innerWidth
      const availableHeight = window.innerHeight

      // Calcular escala para que quepa en ancho y alto, usando el menor para mantener proporción
      const scaleX = availableWidth / wizardWidth
      const scaleY = availableHeight / wizardHeight
      const scale = Math.min(scaleX, scaleY, 1) // No hacer zoom in, solo zoom out si es necesario

      setZoomScale(scale)
    }, 150)
  }, [isFullscreen])

  // Fullscreen functionality (simulado - solo oculta elementos)
  const toggleFullscreen = () => {
    const newFullscreenState = !isFullscreen
    setIsFullscreen(newFullscreenState)
    
    // Agregar/quitar clase al body para ocultar sidebar y header
    if (newFullscreenState) {
      document.body.classList.add("wizard-fullscreen")
      // Calcular zoom después de un pequeño delay para que el DOM se actualice
      setTimeout(() => {
        calculateZoom()
      }, 100)
    } else {
      document.body.classList.remove("wizard-fullscreen")
      setZoomScale(1)
    }
  }

  // Recalcular zoom cuando cambia el tamaño de la ventana o el contenido
  useEffect(() => {
    if (!isFullscreen) {
      setZoomScale(1)
      return
    }

    const handleResize = () => {
      calculateZoom()
    }

    window.addEventListener("resize", handleResize)
    // Recalcular cuando cambia el paso (el contenido puede cambiar de tamaño)
    calculateZoom()

    return () => {
      window.removeEventListener("resize", handleResize)
    }
  }, [isFullscreen, currentStep, calculateZoom])

  // Limpiar clase al desmontar
  useEffect(() => {
    return () => {
      document.body.classList.remove("wizard-fullscreen")
    }
  }, [])

  // Save quote
  const saveQuote = async () => {
    setLoading(true)
    try {
      const supabase = createClient()

      // Use computed quote totals if available, otherwise use manual totals
      const finalTotals = computedQuote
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
            grand_total_usd: totals.grandTotal,
          }

      // Create quote with correct field names matching schema
      const { data: quote, error: quoteError } = await supabase
        .from("quotes")
        .insert({
          quote_number: quoteNumber,
          user_id: currentUserId,
          client_id: clientId || null,
          status: "draft",
          equipment_type: config.equipmentType,
          pyramid_size: config.pyramidSize,
          mobility_type: config.mobilityType || null,
          control_panel: config.controlPanel,
          telemetry: telemetry !== "none" ? telemetry : null,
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
        })
        .select()
        .single()

      if (quoteError) {
        console.error("Quote error:", quoteError)
        throw quoteError
      }

      // Create quote items from auto-generated items
      const itemsToSave = computedQuote ? autoGeneratedItems : items

      if (itemsToSave.length > 0) {
        const quoteItems = itemsToSave.map((item, index) => ({
          quote_id: quote.id,
          product_id: item.product_id || null,
          category: item.category,
          part_number: item.part_number,
          description: item.description,
          quantity: item.quantity,
          list_price_usd: item.list_price_usd,
          discount_percent: item.discount_percent,
          net_price_usd: item.list_price_usd * (1 - item.discount_percent / 100),
          extended_list_usd: item.quantity * item.list_price_usd,
          extended_net_usd: item.quantity * item.list_price_usd * (1 - item.discount_percent / 100),
          sort_order: index,
        }))

        const { error: itemsError } = await supabase.from("quote_items").insert(quoteItems)
        if (itemsError) {
          console.error("Items error:", itemsError)
          throw itemsError
        }
      }

      // Create span configurations
      const allSpans = [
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

      if (config.overhang && config.overhang > 0) {
        allSpans.push({
          quote_id: quote.id,
          span_number: allSpans.length + 1,
          span_type: "overhang",
          diameter: "5-9/16",
          length_m: config.overhang,
        })
      }

      if (allSpans.length > 0) {
        const { error: spansError } = await supabase.from("quote_spans").insert(allSpans)
        if (spansError) {
          console.error("Spans error:", spansError)
          throw spansError
        }
      }

      window.location.href = `/dashboard/quotes/${quote.id}`
    } catch (error) {
      console.error("Error saving quote:", error)
      alert("Error al guardar la cotización: " + (error instanceof Error ? error.message : "Error desconocido"))
    } finally {
      setLoading(false)
    }
  }

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(price || 0)
  }

  // Render step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="flex items-start justify-start">
              <Label>Seleccionar Cliente</Label>
            </div>
            <div className="flex items-start justify-start gap-4">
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
              <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={() => setIsClientDialogOpen(true)}
                  className="gap-2 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Nuevo Cliente
                </Button>
            </div>
            {clients.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No tienes clientes registrados. Puedes continuar sin cliente o crear uno primero.
              </p>
            )}
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base">Tipo de Equipo</Label>
              <div className="grid grid-cols-2 gap-4 mt-3 cursor-pointer">
                <Button
                  type="button"
                  variant={config.equipmentType === "fixed" ? "default" : "outline"}
                  className="h-24 flex-col cursor-pointer group"
                  onClick={() => setConfig({ ...config, equipmentType: "fixed" })}
                >
                  <span className="text-lg font-semibold">Fijo</span>
                  <span className={cn(
                    "text-xs",
                    config.equipmentType === "fixed" 
                      ? "text-white" 
                      : "text-muted-foreground group-hover:text-white"
                  )}>Pivote estacionario</span>
                </Button>
                <Button
                  type="button"
                  variant={config.equipmentType === "mobile" ? "default" : "outline"}
                  className="h-24 flex-col cursor-pointer group"
                  onClick={() => setConfig({ ...config, equipmentType: "mobile" })}
                >
                  <span className="text-lg font-semibold">Móvil</span>
                  <span className={cn(
                    "text-xs",
                    config.equipmentType === "mobile" 
                      ? "text-white" 
                      : "text-muted-foreground group-hover:text-white"
                  )}>Con patines o ruedas</span>
                </Button>
              </div>
            </div>

            {config.equipmentType === "mobile" && (
              <div>
                <Label className="text-base">Tipo de Movilidad</Label>
                <div className="grid grid-cols-3 gap-4 mt-3">
                  <Button
                    type="button"
                    variant={config.mobilityType === "skids" ? "default" : "outline"}
                    className="h-20 flex-col cursor-pointer"
                    onClick={() => setConfig({ ...config, mobilityType: "skids" })}
                  >
                    <span className="font-semibold">Patines</span>
                  </Button>
                  <Button
                    type="button"
                    variant={config.mobilityType === "3W" ? "default" : "outline"}
                    className="h-20 flex-col cursor-pointer"
                    onClick={() => setConfig({ ...config, mobilityType: "3W" })}
                  >
                    <span className="font-semibold">3 Ruedas</span>
                  </Button>
                  <Button
                    type="button"
                    variant={config.mobilityType === "4W" ? "default" : "outline"}
                    className="h-20 flex-col cursor-pointer"
                    onClick={() => setConfig({ ...config, mobilityType: "4W" })}
                  >
                    <span className="font-semibold">4 Ruedas</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base">Tamaño de Pirámide</Label>
              <div className="grid grid-cols-2 gap-4 mt-3">
                <Button
                  type="button"
                  variant={config.pyramidSize === "8-5/8" ? "default" : "outline"}
                  className="h-20 cursor-pointer"
                  onClick={() => setConfig({ ...config, pyramidSize: "8-5/8" })}
                >
                  8-5/8"
                </Button>
                <Button
                  type="button"
                  variant={config.pyramidSize === "6-5/8" ? "default" : "outline"}
                  className="h-20 cursor-pointer"
                  onClick={() => setConfig({ ...config, pyramidSize: "6-5/8" })}
                >
                  6-5/8"
                </Button>
              </div>
            </div>

            <Separator />

            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-base">Tramos 8-5/8"</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="cursor-pointer"
                  onClick={() =>
                    setConfig({
                      ...config,
                      spans_8_5_8: [...config.spans_8_5_8, 61.28],
                    })
                  }
                >
                  <Plus className="h-4 w-4 mr-1" /> Agregar
                </Button>
              </div>
              <div className="space-y-2">
                {config.spans_8_5_8.map((length, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Badge variant="outline">Tramo {index + 1}</Badge>
                    <Select
                      value={length.toString()}
                      onValueChange={(value) => {
                        const newSpans = [...config.spans_8_5_8]
                        newSpans[index] = Number.parseFloat(value)
                        setConfig({ ...config, spans_8_5_8: newSpans })
                      }}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="61.28">61.28m</SelectItem>
                        <SelectItem value="54.57">54.57m</SelectItem>
                        <SelectItem value="47.87">47.87m</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        const newSpans = config.spans_8_5_8.filter((_, i) => i !== index)
                        setConfig({ ...config, spans_8_5_8: newSpans })
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                {config.spans_8_5_8.length === 0 && (
                  <p className="text-sm text-muted-foreground">Sin tramos de 8-5/8"</p>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-base">Tramos 6-5/8"</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="cursor-pointer"
                  onClick={() =>
                    setConfig({
                      ...config,
                      spans_6_5_8: [...config.spans_6_5_8, 61.28],
                    })
                  }
                >
                  <Plus className="h-4 w-4 mr-1" /> Agregar
                </Button>
              </div>
              <div className="space-y-2">
                {config.spans_6_5_8.map((length, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Badge variant="outline">Tramo {index + 1}</Badge>
                    <Select
                      value={length.toString()}
                      onValueChange={(value) => {
                        const newSpans = [...config.spans_6_5_8]
                        newSpans[index] = Number.parseFloat(value)
                        setConfig({ ...config, spans_6_5_8: newSpans })
                      }}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="61.28">61.28m</SelectItem>
                        <SelectItem value="54.57">54.57m</SelectItem>
                        <SelectItem value="47.87">47.87m</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        const newSpans = config.spans_6_5_8.filter((_, i) => i !== index)
                        setConfig({ ...config, spans_6_5_8: newSpans })
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                {config.spans_6_5_8.length === 0 && (
                  <p className="text-sm text-muted-foreground">Sin tramos de 6-5/8"</p>
                )}
              </div>
            </div>

            <div>
              <Label className="text-base">Voladizo (Overhang)</Label>
              <Select
                value={(config.overhang || 0).toString()}
                onValueChange={(value) => setConfig({ ...config, overhang: Number.parseFloat(value) })}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Sin voladizo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Sin voladizo</SelectItem>
                  <SelectItem value="6.7">6.7m (22')</SelectItem>
                  <SelectItem value="13.4">13.4m (44')</SelectItem>
                  <SelectItem value="20.1">20.1m (66')</SelectItem>
                  <SelectItem value="26.8">26.8m (88')</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base">Panel de Control</Label>
              <div className="grid grid-cols-3 gap-4 mt-3">
                {["500C", "FieldVISION", "712C"].map((panel) => (
                  <Button
                    key={panel}
                    type="button"
                    variant={config.controlPanel === panel ? "default" : "outline"}
                    className="h-20 cursor-pointer"
                    onClick={() => setConfig({ ...config, controlPanel: panel as any })}
                  >
                    {panel}
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <Label className="text-base">Telemetría</Label>
              <div className="grid grid-cols-2 gap-4 mt-3">
                {[
                  { value: "none", label: "Sin telemetría" },
                  { value: "GSM", label: "GSM" },
                  { value: "Ethernet", label: "Ethernet" },
                  { value: "FieldNET", label: "FieldNET" },
                ].map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={telemetry === option.value ? "default" : "outline"}
                    className="h-16 cursor-pointer"
                    onClick={() => setTelemetry(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base">Tipo de Aspersor</Label>
              <div className="grid grid-cols-2 gap-4 mt-3">
                {[
                  { value: "I-Wob", label: "I-Wob", desc: "Senninger" },
                  { value: "KometTwister", label: "Komet Twister", desc: "Komet" },
                  { value: "LDN", label: "LDN", desc: "Low Drift Nozzle" },
                  { value: "R3030", label: "R3030", desc: "Nelson Rotator" },
                ].map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={config.sprinklerType === option.value ? "default" : "outline"}
                    className="h-20 flex-col group cursor-pointer"
                    onClick={() => setConfig({ ...config, sprinklerType: option.value as any })}
                  >
                    <span className="font-semibold">{option.label}</span>
                    <span className={cn(
                      "text-xs",
                      config.sprinklerType === option.value 
                        ? "text-white" 
                        : "text-muted-foreground group-hover:text-white"
                    )}>{option.desc}</span>
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <Label className="text-base">Cañón de Punta (Opcional)</Label>
              <div className="grid grid-cols-2 gap-4 mt-3">
                {[
                  { value: undefined, label: "Sin cañón" },
                  { value: "Nelson75", label: "Nelson 75 GPM" },
                  { value: "Nelson100", label: "Nelson 100 GPM" },
                  { value: "SR100", label: "SR100" },
                ].map((option) => (
                  <Button
                    key={option.value || "none"}
                    type="button"
                    variant={config.endGun === option.value ? "default" : "outline"}
                    className="h-16 cursor-pointer"
                    onClick={() => setConfig({ ...config, endGun: option.value as any })}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )

      case 6:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base">Tamaño de Rueda</Label>
              <div className="grid grid-cols-2 gap-4 mt-3">
                {[
                  { value: "11.2x24", label: '11.2 x 24"' },
                  { value: "14.9x24", label: '14.9 x 24"' },
                ].map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={config.wheelSize === option.value ? "default" : "outline"}
                    className="h-20 cursor-pointer"
                    onClick={() => setConfig({ ...config, wheelSize: option.value as any })}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <Label className="text-base">Kit de Conexión Flexible</Label>
              <div className="grid grid-cols-3 gap-4 mt-3">
                {[
                  { value: "none", label: "Sin kit" },
                  { value: "6", label: '6"' },
                  { value: "8", label: '8"' },
                ].map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={(config.connectionKit || "none") === option.value ? "default" : "outline"}
                    className="h-16 cursor-pointer"
                    onClick={() =>
                      setConfig({
                        ...config,
                        connectionKit: option.value === "none" ? undefined : (option.value as any),
                      })
                    }
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base">Tipo de Alineación</Label>
              <div className="grid grid-cols-2 gap-4 mt-3">
                {[
                  { value: "long", label: "Larga" },
                  { value: "cable", label: "Por cable" },
                ].map((option) => (
                  <Button
                    key={option.value}
                    type="button"
                    variant={config.alignmentType === option.value ? "default" : "outline"}
                    className="h-16 cursor-pointer"
                    onClick={() => setConfig({ ...config, alignmentType: option.value as any })}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )

      case 7:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base">Tasa de Aplicación (mm/día)</Label>
              <Input
                type="number"
                value={config.applicationRate_mm}
                onChange={(e) => setConfig({ ...config, applicationRate_mm: Number.parseFloat(e.target.value) || 6 })}
                min={1}
                max={20}
                step={0.5}
                className="mt-2"
              />
              <p className="text-sm text-muted-foreground mt-1">Típico: 5-8 mm/día</p>
            </div>

            <div>
              <Label className="text-base">Horas de Operación por Día</Label>
              <Input
                type="number"
                value={config.operatingHours}
                onChange={(e) => setConfig({ ...config, operatingHours: Number.parseInt(e.target.value) || 21 })}
                min={1}
                max={24}
                className="mt-2"
              />
              <p className="text-sm text-muted-foreground mt-1">Típico: 21-23 horas/día</p>
            </div>

            <div>
              <Label className="text-base">Quebranto Banco/Subsidio (%)</Label>
              <Input
                type="number"
                value={bankSubsidy}
                onChange={(e) => setBankSubsidy(Number.parseFloat(e.target.value) || 0)}
                min={0}
                max={100}
                step={0.1}
                className="mt-2"
              />
            </div>

            <Card className="bg-muted/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Cálculos del Sistema</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Longitud Total</p>
                  <p className="font-mono font-semibold">{(calculations.totalLength_m || 0).toFixed(2)} m</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Área Total</p>
                  <p className="font-mono font-semibold">{(calculations.totalArea_ha || 0).toFixed(2)} ha</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Caudal</p>
                  <p className="font-mono font-semibold">{(calculations.flowRate_m3h || 0).toFixed(1)} m³/h</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Presión</p>
                  <p className="font-mono font-semibold">{(calculations.pressure_psi || 0).toFixed(1)} PSI</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Potencia</p>
                  <p className="font-mono font-semibold">{(calculations.power_kw || 0).toFixed(1)} KW</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Tiempo de Revolución</p>
                  <p className="font-mono font-semibold">{(calculations.revolutionTime_hours || 0).toFixed(1)} h</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case 8:
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Resumen de Cotización</CardTitle>
                <CardDescription>Nro: {quoteNumber}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedClient && (
                  <div>
                    <p className="text-sm text-muted-foreground">Cliente</p>
                    <p className="font-medium">{selectedClient.name}</p>
                    {selectedClient.cuit && <p className="text-sm text-muted-foreground">{selectedClient.cuit}</p>}
                  </div>
                )}

                <Separator />

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Tipo</p>
                    <p className="font-medium">{config.equipmentType === "fixed" ? "Fijo" : "Móvil"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Pirámide</p>
                    <p className="font-medium">{config.pyramidSize}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Panel</p>
                    <p className="font-medium">{config.controlPanel}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Aspersor</p>
                    <p className="font-medium">{config.sprinklerType}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Longitud</p>
                    <p className="font-medium font-mono">{(calculations.totalLength_m || 0).toFixed(2)} m</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Área</p>
                    <p className="font-medium font-mono">{(calculations.totalArea_ha || 0).toFixed(2)} ha</p>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <>
      {/* Botón de pantalla completa */}
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={toggleFullscreen}
        className={cn(
          "fixed bottom-6 right-6 z-50 shadow-lg hover:bg-primary hover:text-primary-foreground transition-colors",
          isFullscreen && "bottom-4 right-4"
        )}
        aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
      >
        {isFullscreen ? (
          <Minimize2 className="h-5 w-5" />
        ) : (
          <Maximize2 className="h-5 w-5" />
        )}
      </Button>

      <div 
        ref={wizardRef}
        className={cn(
          "max-w-3xl mx-auto relative transition-transform duration-300",
          isFullscreen && "fixed inset-0 z-40 bg-background overflow-hidden"
        )}
        style={isFullscreen ? {
          transform: `scale(${zoomScale})`,
          transformOrigin: "center center",
          width: `${100 / zoomScale}%`,
          height: `${100 / zoomScale}%`,
        } : {}}
      >
        <div className={cn(
          isFullscreen && "min-h-full flex flex-col p-6 max-w-5xl mx-auto overflow-y-auto h-full"
        )}>
          {/* Progress */}

      {isFullscreen && (
        <div className="flex items-center justify-center mb-2 bg-black rounded-sm">
          <img decoding="async" src="https://sp-ao.shortpixel.ai/client/to_auto,q_glossy,ret_img,w_300,h_102/https://irri-ar.com.ar/wp-content/uploads/2025/03/Logoweb.png" width="130" alt="Irri Ar" id="logo" />
        </div>
      )}

      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">
            Paso {currentStep} de {STEPS.length}
          </span>
          <span className="text-sm text-muted-foreground">{STEPS[currentStep - 1].title}</span>
        </div>
        <Progress value={(currentStep / STEPS.length) * 100} className="h-2" />
      </div>

      {/* Step indicators */}
      <div className="flex justify-between mb-8 overflow-x-auto pb-2">
        {STEPS.map((step) => (
          <div
            key={step.id}
            onClick={() => {
              // Permitir navegar a pasos ya completados o al paso actual
              if (step.id <= currentStep) {
                setCurrentStep(step.id)
              }
            }}
            className={`flex flex-col items-center min-w-[60px] cursor-pointer transition-opacity ${
              step.id === currentStep
                ? "text-primary"
                : step.id < currentStep
                  ? "text-primary/60 hover:text-primary"
                  : "text-muted-foreground opacity-50 cursor-not-allowed"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                step.id === currentStep
                  ? "bg-primary text-primary-foreground"
                  : step.id < currentStep
                    ? "bg-primary/20 text-primary hover:bg-primary/30"
                    : "bg-muted"
              }`}
            >
              {step.id < currentStep ? <Check className="h-4 w-4" /> : step.id}
            </div>
            <span className="text-xs mt-1 text-center hidden sm:block">{step.title}</span>
          </div>
        ))}
      </div>

      {/* Content Card */}
      <Card>
        <CardHeader>
          <CardTitle>{STEPS[currentStep - 1].title}</CardTitle>
          <CardDescription>{STEPS[currentStep - 1].description}</CardDescription>
          {isRecotizing && (
            <Alert className="mt-4">
              <Info className="h-4 w-4" />
              <AlertDescription>
                Estás creando una nueva cotización basada en una anterior. Los precios se actualizarán automáticamente con los valores actuales.
              </AlertDescription>
            </Alert>
          )}
        </CardHeader>
        <CardContent>{renderStepContent()}</CardContent>
        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 1} className="cursor-pointer">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Anterior
          </Button>

          {currentStep === STEPS.length ? (
            <Button type="button" onClick={saveQuote} disabled={loading} className="cursor-pointer">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Guardar Cotización
                </>
              )}
            </Button>
          ) : (
            <Button type="button" onClick={nextStep} className="cursor-pointer">
              Siguiente
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </CardFooter>
      </Card>
        </div>
      </div>

      {/* Dialog para crear nuevo cliente */}
      <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Crear Nuevo Cliente</DialogTitle>
            <DialogDescription>
              Complete los datos del nuevo cliente. Los campos marcados con * son obligatorios.
            </DialogDescription>
          </DialogHeader>
          <CreateClientForm
            currentUserId={currentUserId}
            onSuccess={(newClient) => {
              // Agregar el nuevo cliente a la lista
              setClients([...clients, newClient])
              // Seleccionar el nuevo cliente automáticamente
              setClientId(newClient.id)
              // Cerrar el dialog
              setIsClientDialogOpen(false)
            }}
            onCancel={() => setIsClientDialogOpen(false)}
            isLoading={isCreatingClient}
            setIsLoading={setIsCreatingClient}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

// Componente de formulario para crear cliente dentro del Dialog
interface CreateClientFormProps {
  currentUserId: string
  onSuccess: (client: { id: string; name: string; cuit: string | null }) => void
  onCancel: () => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

function CreateClientForm({ currentUserId, onSuccess, onCancel, isLoading, setIsLoading }: CreateClientFormProps) {
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get("name") as string,
      cuit: (formData.get("cuit") as string) || null,
      address: (formData.get("address") as string) || null,
      city: (formData.get("city") as string) || null,
      province: (formData.get("province") as string) || null,
      phone: (formData.get("phone") as string) || null,
      email: (formData.get("email") as string) || null,
      notes: (formData.get("notes") as string) || null,
    }

    const supabase = createClient()

    try {
      const insertData = {
        ...data,
        created_by: currentUserId,
      }

      const { data: newClient, error: insertError } = await supabase
        .from("clients")
        .insert(insertData)
        .select()
        .single()

      if (insertError) {
        setError("Error al crear el cliente: " + insertError.message)
        setIsLoading(false)
        return
      }

      // Llamar al callback de éxito con el nuevo cliente
      onSuccess({
        id: newClient.id,
        name: newClient.name,
        cuit: newClient.cuit,
      })
    } catch (err) {
      setError("Error inesperado: " + (err as Error).message)
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-lg">{error}</div>}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="new-client-name">Nombre / Razón Social *</Label>
          <Input id="new-client-name" name="name" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="new-client-cuit">CUIT</Label>
          <Input id="new-client-cuit" name="cuit" placeholder="XX-XXXXXXXX-X" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="new-client-address">Dirección</Label>
        <Input id="new-client-address" name="address" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="new-client-city">Ciudad</Label>
          <Input id="new-client-city" name="city" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="new-client-province">Provincia</Label>
          <Input id="new-client-province" name="province" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="new-client-phone">Teléfono</Label>
          <Input id="new-client-phone" name="phone" type="tel" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="new-client-email">Email</Label>
          <Input id="new-client-email" name="email" type="email" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="new-client-notes">Notas</Label>
        <Textarea id="new-client-notes" name="notes" rows={3} />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Crear Cliente
        </Button>
      </DialogFooter>
    </form>
  )
}
