"use client"

import type React from "react"

import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"
import Link from "next/link"
import { Pencil, Printer, Download, MoreHorizontal, FileText, Package, X } from "lucide-react"
import { QuotePDF } from "./quote-pdf"
import { PackingList } from "./packing-list"

interface QuoteActionsProps {
  quote: any
}

export function QuoteActions({ quote }: QuoteActionsProps) {
  const [showPDF, setShowPDF] = useState(false)
  const [showPackingList, setShowPackingList] = useState(false)
  const pdfRef = useRef<HTMLDivElement>(null)
  const packingRef = useRef<HTMLDivElement>(null)

  const handlePrint = (ref: React.RefObject<HTMLDivElement | null>, title: string) => {
    if (!ref.current) return

    const element = ref.current

    // Clonar el elemento primero
    const clone = element.cloneNode(true) as HTMLElement

    // Función para copiar estilos del original al clon
    const copyStylesToClone = (original: HTMLElement | Element, cloned: HTMLElement | Element): void => {
      if (original.nodeType !== Node.ELEMENT_NODE || cloned.nodeType !== Node.ELEMENT_NODE) return

      const origEl = original as HTMLElement
      const cloneEl = cloned as HTMLElement

      // Obtener estilos computados del elemento original
      const styles = window.getComputedStyle(origEl)

      // Capturar todas las propiedades CSS computadas
      let inlineStyle = ""
      
      // Recorrer todas las propiedades CSS disponibles
      const allProps = Array.from(styles) as string[]
      allProps.forEach((prop) => {
        const value = styles.getPropertyValue(prop)
        // Incluir todas las propiedades con valores, filtrando solo valores por defecto muy básicos
        if (value && value.trim() !== '') {
          inlineStyle += `${prop}: ${value}; `
        }
      })

      // Preservar estilos inline originales si existen
      if (origEl.style && origEl.style.length > 0) {
        inlineStyle = origEl.style.cssText + " " + inlineStyle
      }

      // Aplicar estilos al elemento clonado
      if (inlineStyle.trim()) {
        cloneEl.setAttribute('style', inlineStyle)
      }

      // Procesar hijos recursivamente (original y clon en paralelo)
      const origChildren = Array.from(origEl.children)
      const cloneChildren = Array.from(cloneEl.children)
      
      origChildren.forEach((origChild, index) => {
        if (cloneChildren[index]) {
          copyStylesToClone(origChild, cloneChildren[index])
        }
      })
    }

    // Copiar estilos del original al clon
    copyStylesToClone(element, clone)

    const printContent = clone.outerHTML

    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <meta charset="utf-8">
          <style>
            * {
              box-sizing: border-box;
            }
            
            html, body {
              margin: 0;
              padding: 0;
            }
            
            body {
              padding: 16px;
              background-color: #f9fafb;
            }
            
            /* Contenedor que simula el del diálogo */
            .print-wrapper {
              max-width: 210mm;
              margin: 0 auto;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              overflow: hidden;
              background-color: white;
              box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
            }
            
            /* Asegurar que las tablas y otros elementos se rendericen bien */
            table {
              border-collapse: collapse;
            }
            
            img {
              max-width: 100%;
              height: auto;
            }
            
            @media print {
              html, body {
                margin: 0;
                padding: 0;
                background: white;
              }
              
              body {
                padding: 0;
                background-color: white;
              }
              
              .print-wrapper {
                max-width: 100%;
                border: none;
                border-radius: 0;
                box-shadow: none;
                margin: 0;
              }
              
              @page {
                size: A4;
                margin: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-wrapper">
            ${printContent}
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 250)
  }

  return (
    <>
      <div className="flex gap-2">
        {/* <Button variant="outline" asChild>
          <Link href={`/dashboard/quotes/${quote.id}/edit`}>
            <Pencil className="mr-2 h-4 w-4" />
            Editar
          </Link>
        </Button> */}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Printer className="mr-2 h-4 w-4" />
              Imprimir
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setShowPDF(true)}>
              <FileText className="mr-2 h-4 w-4" />
              Proforma
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowPackingList(true)}>
              <Package className="mr-2 h-4 w-4" />
              Packing List
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Download className="mr-2 h-4 w-4" />
              Exportar Excel
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">Eliminar Cotización</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu> */}
      </div>

      {/* PDF Preview Dialog */}
      <Dialog open={showPDF} onOpenChange={setShowPDF}>
        <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[95vw] h-[95vh] max-h-[95vh] flex flex-col p-0">
          <VisuallyHidden>
            <DialogTitle>Vista previa de Proforma</DialogTitle>
          </VisuallyHidden>
          <div className="flex justify-end gap-2 p-4 border-b bg-background sticky top-0 z-10">
            <Button onClick={() => handlePrint(pdfRef, `Proforma-${quote.quote_number}`)}>
              <Printer className="mr-2 h-4 w-4" />
              Imprimir / Guardar PDF
            </Button>
            <Button variant="outline" onClick={() => setShowPDF(false)}>
              <X className="mr-2 h-4 w-4" />
              Cerrar
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
            <div className="border rounded-lg overflow-hidden bg-white shadow-sm mx-auto" style={{ maxWidth: "210mm" }}>
              <QuotePDF ref={pdfRef} quote={quote} />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Packing List Preview Dialog */}
      <Dialog open={showPackingList} onOpenChange={setShowPackingList}>
        <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[95vw] h-[95vh] max-h-[95vh] flex flex-col p-0">
          <VisuallyHidden>
            <DialogTitle>Vista previa de Packing List</DialogTitle>
          </VisuallyHidden>
          <div className="flex justify-end gap-2 p-4 border-b bg-background sticky top-0 z-10">
            <Button onClick={() => handlePrint(packingRef, `PackingList-${quote.quote_number}`)}>
              <Printer className="mr-2 h-4 w-4" />
              Imprimir / Guardar PDF
            </Button>
            <Button variant="outline" onClick={() => setShowPackingList(false)}>
              <X className="mr-2 h-4 w-4" />
              Cerrar
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
            <div className="border rounded-lg overflow-hidden bg-white shadow-sm mx-auto" style={{ maxWidth: "210mm" }}>
              <PackingList ref={packingRef} quote={quote} />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
