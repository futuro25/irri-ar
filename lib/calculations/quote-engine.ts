/**
 * Quote Calculation Engine
 * Based on the Excel logic and rule_keys_mapping.json
 */

export type ItemSource = "9500p" | "sprinkler"

export interface CustomerInput {
  name: string
  cuit: string
}

export interface FlagsInput {
  // mobility
  is_mobile: number // 0|1
  is_fixed: number // 0|1

  // diameter flags
  diameter_6_5_8: number
  diameter_8_5_8: number

  // panels
  panel_500c: number
  panel_fieldvision: number
  panel_712c: number

  // options
  booster_transformer: number
  fieldnet_enabled: number
  auto_reverse_auto_stop: number
  barricade: number

  // alignment
  alignment_long_non_wire: number
  alignment_wire: number

  // mobility type
  mobility_skids: number
  mobility_3w: number
  mobility_4w: number

  // wheel / riser
  wheel_r8: number
  wheel_r12: number

  // overhang option flags
  overhang_option_22_44: number
  overhang_option_66_88: number

  // end gun options
  nelson_r55i: number

  // other
  high_speed_motors_59rpm: number
}

export interface StructureInput {
  span_qty_61_28m_d6_5_8: number
  span_qty_54_57m_d6_5_8: number
  span_qty_47_87m_d6_5_8: number

  span_qty_54_57m_d8_5_8: number
  span_qty_47_87m_d8_5_8: number

  overhang_qty_6_7m: number
  overhang_qty_13_4m: number
  overhang_qty_20_1m: number
  overhang_qty_26_8m: number
}

export interface FinanceInput {
  quebranto_subsidio_factor: number // default 1
}

export interface InputsJson {
  customer: CustomerInput
  flags: FlagsInput
  structure: StructureInput
  finance: FinanceInput
}

export interface AdminInputs {
  admin_margin_percent: number // admin-only; default 0
}

export interface Derived {
  total_spans_qty: number
  total_overhangs_qty: number
}

export interface CatalogItemRule {
  source: ItemSource
  part_number: string
  description: string
  unit_price: number
  qty_expr: string | null
  qty_type?: "int" | "float"
  sort_order?: number
}

export interface ComputedLine {
  part_number: string
  description: string
  qty: number
  unit_price: number
  line_total: number
  source: ItemSource
  sort_order?: number
}

export interface Totals {
  list_price_9500p: number
  list_price_sprinkler: number

  dealer_discount_percent: number
  additional_discount_9500p_percent: number
  additional_discount_sprinkler_percent: number

  dealer_net_9500p: number
  dealer_net_sprinkler: number

  total_ex_factory_dealer_net: number
  admin_margin_percent: number
  valor_final: number

  quebranto_subsidio_factor: number
  precio_equipo_nacionalizado: number

  flete_seguro: number
  armado: number
  importe_total: number
}

export interface ComputedJson {
  derived: Derived
  items: {
    "9500p": ComputedLine[]
    sprinkler: ComputedLine[]
  }
  totals: Totals
}

// ===========================
// Helpers
// ===========================

function clampNonNegativeNumber(x: number): number {
  if (!Number.isFinite(x)) return 0
  if (x < 0) return 0
  return x
}

function toQtyInt(x: number): number {
  if (!Number.isFinite(x)) return 0
  if (x <= 0) return 0
  const rounded = Math.round(x)
  if (Math.abs(x - rounded) < 1e-9) return rounded
  return Math.floor(x)
}

function toQtyFloat(x: number): number {
  if (!Number.isFinite(x)) return 0
  if (x <= 0) return 0
  const r = Math.round(x * 1000) / 1000
  return r
}

function sum(nums: number[]): number {
  return nums.reduce((a, b) => a + b, 0)
}

// ===========================
// Derived calculations
// ===========================

export function computeDerived(inputs: InputsJson): Derived {
  const s = inputs.structure

  const total_spans_qty =
    (s.span_qty_61_28m_d6_5_8 || 0) +
    (s.span_qty_54_57m_d6_5_8 || 0) +
    (s.span_qty_47_87m_d6_5_8 || 0) +
    (s.span_qty_54_57m_d8_5_8 || 0) +
    (s.span_qty_47_87m_d8_5_8 || 0)

  const total_overhangs_qty =
    (s.overhang_qty_6_7m || 0) + (s.overhang_qty_13_4m || 0) + (s.overhang_qty_20_1m || 0) + (s.overhang_qty_26_8m || 0)

  return { total_spans_qty, total_overhangs_qty }
}

// ===========================
// Expression evaluator (safe)
// ===========================

type Token =
  | { t: "num"; v: number }
  | { t: "id"; v: string }
  | { t: "op"; v: "+" | "-" | "*" | "/" }
  | { t: "lp" }
  | { t: "rp" }
  | { t: "func"; v: string }
  | { t: "comma" }

function tokenize(expr: string): Token[] {
  const s = expr.trim()
  const tokens: Token[] = []
  let i = 0

  const isSpace = (c: string) => c === " " || c === "\t" || c === "\n" || c === "\r"
  const isDigit = (c: string) => c >= "0" && c <= "9"
  const isIdStart = (c: string) => (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c === "_"
  const isIdChar = (c: string) => isIdStart(c) || isDigit(c) || c === "."

  while (i < s.length) {
    const c = s[i]

    if (isSpace(c)) {
      i++
      continue
    }

    if (c === "(") {
      tokens.push({ t: "lp" })
      i++
      continue
    }
    if (c === ")") {
      tokens.push({ t: "rp" })
      i++
      continue
    }
    if (c === ",") {
      tokens.push({ t: "comma" })
      i++
      continue
    }

    if (c === "+" || c === "-" || c === "*" || c === "/") {
      tokens.push({ t: "op", v: c })
      i++
      continue
    }

    // number
    if (isDigit(c) || (c === "." && i + 1 < s.length && isDigit(s[i + 1]))) {
      let j = i
      while (j < s.length && (isDigit(s[j]) || s[j] === ".")) j++
      const n = Number(s.slice(i, j))
      tokens.push({ t: "num", v: Number.isFinite(n) ? n : 0 })
      i = j
      continue
    }

    // identifier or function
    if (isIdStart(c)) {
      let j = i
      while (j < s.length && isIdChar(s[j])) j++
      const name = s.slice(i, j)

      // Check if it's a function (followed by parenthesis)
      const upperName = name.toUpperCase()
      if (
        upperName === "ROUNDUP" ||
        upperName === "IF" ||
        upperName === "MAX" ||
        upperName === "MIN"
      ) {
        tokens.push({ t: "func", v: upperName })
      } else {
        tokens.push({ t: "id", v: name })
      }
      i = j
      continue
    }

    // Skip unknown characters (like single quotes from Excel references)
    i++
  }

  return tokens
}

function precedence(op: "+" | "-" | "*" | "/"): number {
  if (op === "*" || op === "/") return 2
  return 1
}

function getPathValue(context: Record<string, unknown>, path: string): number {
  // path like: inputs.is_mobile or derived.total_spans_qty
  const parts = path.split(".")
  let cur: unknown = context
  for (const p of parts) {
    if (cur == null) return 0
    cur = (cur as Record<string, unknown>)[p]
  }
  const n = Number(cur)
  return Number.isFinite(n) ? n : 0
}

export function evalExpr(expr: string | null, context: Record<string, unknown>): number {
  if (!expr || expr.trim() === "") return 0

  // Clean up Excel-specific syntax
  let cleanExpr = expr
    // Remove Excel sheet references like 'Lista 9500P '!A50
    .replace(/'[^']*'![A-Z]+\d+/g, "0")
    // Remove CE.xxx references (cross-sheet references)
    .replace(/CE\.[A-Z]\d+/g, "0")
    // Handle leading + (Excel quirk)
    .replace(/\(\+/g, "(")
    .replace(/^\+/, "")
    // Handle double plus signs
    .replace(/\+\+/g, "+")

  // Note: Cell references like A19, A26 are handled separately
  // They should be replaced with computed_item_N before calling this function

  try {
    const tokens = tokenize(cleanExpr)
    return evalTokens(tokens, context)
  } catch (error) {
    // Log error in development
    if (process.env.NODE_ENV === "development") {
      console.warn("Expression evaluation error:", expr, error)
    }
    return 0
  }
}

function evalTokens(tokens: Token[], context: Record<string, unknown>): number {
  // Simple recursive descent parser for expressions with functions
  let pos = 0

  function peek(): Token | undefined {
    return tokens[pos]
  }

  function consume(): Token | undefined {
    return tokens[pos++]
  }

  function parseExpr(): number {
    return parseAddSub()
  }

  function parseAddSub(): number {
    let left = parseMulDiv()

    while (peek()?.t === "op" && (peek()?.v === "+" || peek()?.v === "-")) {
      const op = consume() as { t: "op"; v: "+" | "-" }
      const right = parseMulDiv()
      if (op.v === "+") left = left + right
      else left = left - right
    }

    return left
  }

  function parseMulDiv(): number {
    let left = parseUnary()

    while (peek()?.t === "op" && (peek()?.v === "*" || peek()?.v === "/")) {
      const op = consume() as { t: "op"; v: "*" | "/" }
      const right = parseUnary()
      if (op.v === "*") left = left * right
      else left = right === 0 ? 0 : left / right
    }

    return left
  }

  function parseUnary(): number {
    if (peek()?.t === "op" && peek()?.v === "-") {
      consume()
      return -parsePrimary()
    }
    if (peek()?.t === "op" && peek()?.v === "+") {
      consume()
      return parsePrimary()
    }
    return parsePrimary()
  }

  function parsePrimary(): number {
    const tok = peek()

    if (!tok) return 0

    if (tok.t === "num") {
      consume()
      return tok.v
    }

    if (tok.t === "id") {
      consume()
      return getPathValue(context, tok.v)
    }

    if (tok.t === "func") {
      consume()
      const funcName = tok.v

      // Expect (
      if (peek()?.t !== "lp") return 0
      consume()

      const args: number[] = []
      while (peek() && peek()?.t !== "rp") {
        args.push(parseExpr())
        if (peek()?.t === "comma") consume()
      }

      // Expect )
      if (peek()?.t === "rp") consume()

      if (funcName === "ROUNDUP") {
        const value = args[0] || 0
        const decimals = args[1] || 0
        const factor = Math.pow(10, decimals)
        return Math.ceil(value * factor) / factor
      }

      if (funcName === "IF") {
        const condition = args[0] || 0
        const trueVal = args[1] ?? 0
        const falseVal = args[2] ?? 0
        // In Excel, IF treats any non-zero as true, zero as false
        return condition !== 0 ? trueVal : falseVal
      }
      
      if (funcName === "MAX") {
        return Math.max(...args)
      }
      
      if (funcName === "MIN") {
        return Math.min(...args)
      }

      return 0
    }

    if (tok.t === "lp") {
      consume()
      const result = parseExpr()
      if (peek()?.t === "rp") consume()
      return result
    }

    return 0
  }

  return parseExpr()
}

// ===========================
// Pricing parameters
// ===========================

export interface PricingParams {
  dealer_discount_percent: number // e.g. 25
  additional_discount_9500p_percent: number // e.g. 0
  additional_discount_sprinkler_percent: number // e.g. 0.35
  armado_rate_per_unit: number // e.g. 950
  flete_seguro_params?: Record<string, unknown>
}

// ===========================
// Main engine
// ===========================

/**
 * Validates inputs according to business rules
 */
export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

export function validateInputs(inputs: InputsJson): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Customer validation
  if (!inputs.customer.name || inputs.customer.name.trim() === "") {
    errors.push("Customer name is required")
  }
  if (!inputs.customer.cuit || inputs.customer.cuit.trim() === "") {
    errors.push("Customer CUIT is required")
  }

  // Equipment type: exactly one should be 1 (or both 0 for draft)
  const equipmentFlags = inputs.flags.is_mobile + inputs.flags.is_fixed
  if (equipmentFlags > 1) {
    errors.push("Cannot have both mobile and fixed equipment selected")
  }

  // Diameter: exactly one should be 1
  const diameterFlags = inputs.flags.diameter_6_5_8 + inputs.flags.diameter_8_5_8
  if (diameterFlags > 1) {
    errors.push("Cannot have both diameter sizes selected")
  } else if (diameterFlags === 0) {
    warnings.push("No diameter selected - quote may be incomplete")
  }

  // Panel: exactly one should be 1
  const panelFlags =
    inputs.flags.panel_500c + inputs.flags.panel_fieldvision + inputs.flags.panel_712c
  if (panelFlags > 1) {
    errors.push("Cannot have multiple control panels selected")
  } else if (panelFlags === 0) {
    warnings.push("No control panel selected - quote may be incomplete")
  }

  // Mobility type: at most one should be 1
  const mobilityFlags =
    inputs.flags.mobility_skids + inputs.flags.mobility_3w + inputs.flags.mobility_4w
  if (mobilityFlags > 1) {
    errors.push("Cannot have multiple mobility types selected")
  }

  // Alignment: at most one should be 1
  const alignmentFlags = inputs.flags.alignment_long_non_wire + inputs.flags.alignment_wire
  if (alignmentFlags > 1) {
    errors.push("Cannot have both alignment types selected")
  }

  // Wheel size: at most one should be 1
  const wheelFlags = inputs.flags.wheel_r8 + inputs.flags.wheel_r12
  if (wheelFlags > 1) {
    errors.push("Cannot have both wheel sizes selected")
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

export function computeQuote(args: {
  inputs: InputsJson
  admin: AdminInputs
  catalog: CatalogItemRule[]
  pricing: PricingParams
}): ComputedJson {
  const { inputs, admin, catalog, pricing } = args

  const derived = computeDerived(inputs)

  // evaluator context
  const context = {
    inputs: {
      ...inputs.flags,
      ...inputs.structure,
      ...inputs.finance,
      customer_name: inputs.customer.name,
      customer_cuit: inputs.customer.cuit,
    },
    derived,
  }

  // Map to store computed quantities by sort_order (row number)
  // This allows items to reference other items' computed quantities (A19, A26, etc.)
  const computedQuantities = new Map<number, number>()

  const lines9500: ComputedLine[] = []
  const linesSpr: ComputedLine[] = []

  // Process items in multiple passes to handle dependencies
  // Items can reference other items' computed quantities via computed_item_N
  const itemsToProcess = [...catalog]
  const processedItems = new Set<number>()
  const maxPasses = 20 // Prevent infinite loops
  let pass = 0

  while (itemsToProcess.length > 0 && pass < maxPasses) {
    pass++
    const remainingItems: CatalogItemRule[] = []
    let progressMade = false

    for (const item of itemsToProcess) {
      const row = item.sort_order ?? 0
      
      if (processedItems.has(row)) {
        continue // Already processed
      }

      if (!item.qty_expr) {
        // Items without qty_expr are conditional/manual - skip for now
        processedItems.add(row)
        progressMade = true
        continue
      }

      // Check if expression has unresolved cell references
      let resolvedExpr = item.qty_expr
      let allResolved = true

      // Resolve computed_item_N references
      resolvedExpr = resolvedExpr.replace(/computed_item_(\d+)/g, (match, rowNum) => {
        const refRow = parseInt(rowNum, 10)
        const refQty = computedQuantities.get(refRow)
        if (refQty === undefined) {
          allResolved = false
          return "0" // Use 0 as placeholder if not resolved yet
        }
        return refQty.toString()
      })

      if (!allResolved) {
        // Some references are not yet computed, try again in next pass
        remainingItems.push(item)
        continue
      }

      // Evaluate the resolved expression
      const raw = evalExpr(resolvedExpr, context)
      const qty = item.qty_type === "float" ? toQtyFloat(raw) : toQtyInt(raw)

      // Store computed quantity for other items to reference
      computedQuantities.set(row, qty)
      processedItems.add(row)
      progressMade = true

      // Only add to output if quantity > 0
      if (qty > 0) {
        const unit_price = Number.isFinite(item.unit_price) ? item.unit_price : 0
        const line_total = qty * unit_price

        const line: ComputedLine = {
          source: item.source,
          part_number: item.part_number,
          description: item.description,
          qty,
          unit_price,
          line_total,
          sort_order: item.sort_order,
        }

        if (item.source === "9500p") lines9500.push(line)
        else linesSpr.push(line)
      }
    }

    // If no progress was made, break to avoid infinite loop
    if (!progressMade) {
      break
    }

    itemsToProcess.length = 0
    itemsToProcess.push(...remainingItems)
  }

  // Sort by sort_order
  lines9500.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  linesSpr.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))

  const list_price_9500p = sum(lines9500.map((l) => l.line_total))
  const list_price_sprinkler = sum(linesSpr.map((l) => l.line_total))

  const dealer_discount_percent = pricing.dealer_discount_percent ?? 25
  const add_9500 = pricing.additional_discount_9500p_percent ?? 0
  const add_spr = pricing.additional_discount_sprinkler_percent ?? 0

  const ex_factory_9500p = list_price_9500p * (1 - dealer_discount_percent / 100)
  const dealer_net_9500p = ex_factory_9500p * (1 - add_9500 / 100)

  const ex_factory_spr = list_price_sprinkler * (1 - dealer_discount_percent / 100)
  const dealer_net_spr = ex_factory_spr * (1 - add_spr / 100)

  const total_ex_factory_dealer_net = dealer_net_9500p + dealer_net_spr

  const admin_margin_percent = admin.admin_margin_percent ?? 0
  const valor_final =
    admin_margin_percent > 0
      ? total_ex_factory_dealer_net / (1 - admin_margin_percent / 100)
      : total_ex_factory_dealer_net

  const quebranto_subsidio_factor = inputs.finance.quebranto_subsidio_factor ?? 1
  const precio_equipo_nacionalizado = valor_final / Math.max(0.000001, quebranto_subsidio_factor)

  const armado_rate = pricing.armado_rate_per_unit ?? 0
  const armado = (derived.total_spans_qty + derived.total_overhangs_qty) * armado_rate

  // Freight/insurance placeholder
  const flete_seguro = 0

  const importe_total = precio_equipo_nacionalizado + flete_seguro + armado

  const totals: Totals = {
    list_price_9500p,
    list_price_sprinkler,

    dealer_discount_percent,
    additional_discount_9500p_percent: add_9500,
    additional_discount_sprinkler_percent: add_spr,

    dealer_net_9500p,
    dealer_net_sprinkler: dealer_net_spr,

    total_ex_factory_dealer_net,
    admin_margin_percent,
    valor_final: clampNonNegativeNumber(valor_final),

    quebranto_subsidio_factor,
    precio_equipo_nacionalizado: clampNonNegativeNumber(precio_equipo_nacionalizado),

    flete_seguro: clampNonNegativeNumber(flete_seguro),
    armado: clampNonNegativeNumber(armado),
    importe_total: clampNonNegativeNumber(importe_total),
  }

  return {
    derived,
    items: { "9500p": lines9500, sprinkler: linesSpr },
    totals,
  }
}

// ===========================
// Default inputs factory
// ===========================

export function createDefaultInputs(): InputsJson {
  return {
    customer: {
      name: "",
      cuit: "",
    },
    flags: {
      is_mobile: 0,
      is_fixed: 0,
      diameter_6_5_8: 0,
      diameter_8_5_8: 0,
      panel_500c: 0,
      panel_fieldvision: 0,
      panel_712c: 0,
      booster_transformer: 0,
      fieldnet_enabled: 0,
      auto_reverse_auto_stop: 0,
      barricade: 0,
      alignment_long_non_wire: 0,
      alignment_wire: 0,
      mobility_skids: 0,
      mobility_3w: 0,
      mobility_4w: 0,
      wheel_r8: 0,
      wheel_r12: 0,
      overhang_option_22_44: 0,
      overhang_option_66_88: 0,
      nelson_r55i: 0,
      high_speed_motors_59rpm: 0,
    },
    structure: {
      span_qty_61_28m_d6_5_8: 0,
      span_qty_54_57m_d6_5_8: 0,
      span_qty_47_87m_d6_5_8: 0,
      span_qty_54_57m_d8_5_8: 0,
      span_qty_47_87m_d8_5_8: 0,
      overhang_qty_6_7m: 0,
      overhang_qty_13_4m: 0,
      overhang_qty_20_1m: 0,
      overhang_qty_26_8m: 0,
    },
    finance: {
      quebranto_subsidio_factor: 1,
    },
  }
}

export function createDefaultAdminInputs(): AdminInputs {
  return {
    admin_margin_percent: 37, // Default from Excel
  }
}

export function createDefaultPricingParams(): PricingParams {
  return {
    dealer_discount_percent: 25,
    additional_discount_9500p_percent: 0,
    additional_discount_sprinkler_percent: 0,
    armado_rate_per_unit: 950,
  }
}
