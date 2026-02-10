"use client"

import { forwardRef } from "react"

interface PackingListProps {
  quote: any
}

export const PackingList = forwardRef<HTMLDivElement, PackingListProps>(({ quote }, ref) => {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es-AR")
  }

  // Group items by category
  const groupedItems =
    quote.items?.reduce((acc: any, item: any) => {
      const category = item.category || "Otros"
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(item)
      return acc
    }, {}) || {}

  return (
    <div ref={ref} className="bg-white p-8 text-black text-sm" style={{ width: "210mm", minHeight: "297mm" }}>
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-gray-800 pb-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">IRRI-AR</h1>
          <p className="text-gray-600">Equipos de Riego por Pivote</p>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold text-gray-700">PACKING LIST</h2>
          <p className="text-lg font-mono">{quote.quote_number}</p>
          <p className="text-gray-600">Fecha: {formatDate(quote.created_at)}</p>
        </div>
      </div>

      {/* Client Info */}
      {quote.clients && (
        <div className="mb-6 p-3 bg-gray-50 rounded">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-500">Cliente:</span> <strong>{quote.clients.name}</strong>
            </div>
            {quote.clients.cuit && (
              <div>
                <span className="text-gray-500">CUIT:</span> {quote.clients.cuit}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Equipment Summary */}
      <div className="mb-6 p-3 bg-gray-100 rounded">
        <h3 className="font-bold text-gray-700 mb-2">RESUMEN DEL EQUIPO</h3>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Tipo:</span> {quote.equipment_type === "fixed" ? "Fijo" : "Móvil"}
          </div>
          <div>
            <span className="text-gray-500">Pirámide:</span> {quote.pyramid_size}
          </div>
          <div>
            <span className="text-gray-500">Longitud:</span> {quote.total_length_m}m
          </div>
          <div>
            <span className="text-gray-500">Tramos:</span> {quote.spans?.length || 0}
          </div>
          <div>
            <span className="text-gray-500">Panel:</span> {quote.control_panel}
          </div>
          <div>
            <span className="text-gray-500">Aspersor:</span> {quote.sprinkler_type}
          </div>
        </div>
      </div>

      {/* Spans Detail */}
      {quote.spans && quote.spans.length > 0 && (
        <div className="mb-6">
          <h3 className="font-bold text-gray-700 mb-2 border-b pb-1">CONFIGURACIÓN DE TRAMOS</h3>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 text-left">Nro.</th>
                <th className="p-2 text-left">Tipo</th>
                <th className="p-2 text-left">Diámetro</th>
                <th className="p-2 text-right">Longitud (m)</th>
                <th className="p-2 text-center">Check</th>
              </tr>
            </thead>
            <tbody>
              {quote.spans.map((span: any, index: number) => (
                <tr key={span.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="p-2">{span.span_number}</td>
                  <td className="p-2 capitalize">{span.span_type === "overhang" ? "Voladizo" : "Tramo"}</td>
                  <td className="p-2">{span.diameter}</td>
                  <td className="p-2 text-right font-mono">{span.length_m}</td>
                  <td className="p-2 text-center">
                    <div className="w-4 h-4 border border-gray-400 mx-auto"></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Items by Category */}
      {Object.keys(groupedItems).length > 0 && (
        <div className="mb-6">
          <h3 className="font-bold text-gray-700 mb-2 border-b pb-1">LISTA DE COMPONENTES</h3>
          {Object.entries(groupedItems).map(([category, items]: [string, any]) => (
            <div key={category} className="mb-4">
              <h4 className="font-semibold text-gray-600 bg-gray-100 p-2 text-xs uppercase">{category}</h4>
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    <th className="p-2 text-left">Código</th>
                    <th className="p-2 text-left">Descripción</th>
                    <th className="p-2 text-center">Cantidad</th>
                    <th className="p-2 text-center">Check</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item: any, index: number) => (
                    <tr key={item.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="p-2 font-mono">{item.part_number}</td>
                      <td className="p-2">{item.description}</td>
                      <td className="p-2 text-center font-mono">{item.quantity}</td>
                      <td className="p-2 text-center">
                        <div className="w-4 h-4 border border-gray-400 mx-auto"></div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* Signature Area */}
      <div className="mt-12 grid grid-cols-2 gap-8">
        <div>
          <div className="border-b border-gray-400 h-12 mb-2"></div>
          <p className="text-xs text-gray-500 text-center">Firma Responsable Despacho</p>
        </div>
        <div>
          <div className="border-b border-gray-400 h-12 mb-2"></div>
          <p className="text-xs text-gray-500 text-center">Firma Recepción Cliente</p>
        </div>
      </div>

      {/* Notes */}
      <div className="mt-8 text-xs text-gray-500">
        <p className="font-bold mb-1">OBSERVACIONES:</p>
        <div className="border border-gray-300 h-24 rounded"></div>
      </div>

      {/* Footer */}
      {/* <div className="absolute bottom-8 left-8 right-8 text-xs text-gray-400 text-center border-t pt-4">
        IRRI-AR - Packing List | {quote.quote_number} | {formatDate(quote.created_at)}
      </div> */}
    </div>
  )
})

PackingList.displayName = "PackingList"
