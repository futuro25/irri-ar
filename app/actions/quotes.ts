"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import type { PivotConfig } from "@/lib/calculations/pivot"

/**
 * Converts a saved quote back to PivotConfig format
 */
export function quoteToPivotConfig(quote: any, spans: any[]): PivotConfig {
  // Separate spans by diameter
  const spans_8_5_8: number[] = []
  const spans_6_5_8: number[] = []
  let overhang = 0

  spans.forEach((span) => {
    if (span.span_type === "overhang") {
      overhang = span.length_m
    } else if (span.diameter === "8-5/8") {
      spans_8_5_8.push(span.length_m)
    } else if (span.diameter === "6-5/8") {
      spans_6_5_8.push(span.length_m)
    }
  })

  // Convert connection_kit from DB format ('6"', '8"') to config format ("6", "8")
  let connectionKit: "6" | "8" | undefined = undefined
  if (quote.connection_kit === '6"') {
    connectionKit = "6"
  } else if (quote.connection_kit === '8"') {
    connectionKit = "8"
  }

  // Convert telemetry - if null/undefined, don't include it (will default to "none" in wizard)
  const telemetry = quote.telemetry as "GSM" | "Ethernet" | "FieldNET" | "PivotControl" | undefined

  return {
    equipmentType: (quote.equipment_type || "fixed") as "fixed" | "mobile",
    pyramidSize: (quote.pyramid_size || "8-5/8") as "6-5/8" | "8-5/8",
    mobilityType: quote.mobility_type as "skids" | "3W" | "4W" | undefined,
    controlPanel: (quote.control_panel || "FieldVISION") as "500C" | "FieldVISION" | "712C",
    telemetry,
    alignmentType: (quote.alignment_type || "long") as "long" | "cable",
    sprinklerType: (quote.sprinkler_type || "I-Wob") as "I-Wob" | "KometTwister" | "LDN" | "R3030",
    endGun: quote.end_gun as "Nelson75" | "Nelson100" | "Komet101" | "SR100" | undefined,
    wheelSize: (quote.wheel_size || "14.9x24") as "11.2x24" | "14.9x24",
    connectionKit,
    spans_8_5_8,
    spans_6_5_8,
    overhang: overhang || undefined,
    applicationRate_mm: quote.application_rate_mm || 6,
    operatingHours: quote.revolution_time_hours || 21,
  }
}

/**
 * Server action to recotize a quote
 * Redirects to wizard with pre-filled data
 */
export async function recotizeQuote(quoteId: string) {
  const supabase = await createClient()

  // Get quote with spans
  const { data: quote } = await supabase.from("quotes").select("*, clients(*)").eq("id", quoteId).single()

  if (!quote) {
    throw new Error("Cotización no encontrada")
  }

  const { data: spans } = await supabase.from("quote_spans").select("*").eq("quote_id", quoteId).order("span_number")

  // Convert to PivotConfig
  const config = quoteToPivotConfig(quote, spans || [])

  // Encode config as URL params
  const params = new URLSearchParams({
    recotize: "true",
    quoteId: quoteId,
    clientId: quote.client_id || "",
    config: JSON.stringify(config),
    bankSubsidy: String(quote.bank_subsidy || 1),
  })

  redirect(`/dashboard/quotes/wizard?${params.toString()}`)
}
