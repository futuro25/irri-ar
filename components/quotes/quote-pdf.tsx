"use client"

import { forwardRef } from "react"

interface QuotePDFProps {
  quote: any
}

export const QuotePDF = forwardRef<HTMLDivElement, QuotePDFProps>(({ quote }, ref) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(price || 0)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es-AR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <div ref={ref} className="bg-white p-8 text-black text-sm" style={{ width: "210mm", minHeight: "297mm" }}>
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-gray-800 pb-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">IRRI-AR</h1>
          <p className="text-gray-600">Equipos de Riego por Pivote</p>
          <p className="text-xs text-gray-500 mt-2">
            CUIT: 30-70978189-4
            <br />
            Ing. Brutos: 123456789
          </p>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold text-gray-700">PROFORMA</h2>
          <p className="text-lg font-mono">{quote.quote_number}</p>
          <p className="text-gray-600 mt-2">Fecha: {formatDate(quote.created_at)}</p>
        </div>
      </div>

      {/* Client Info */}
      {quote.clients && (
        <div className="mb-6 p-4 bg-gray-50 rounded">
          <h3 className="font-bold text-gray-700 mb-2">DATOS DEL CLIENTE</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-500">Cliente:</span> <strong>{quote.clients.name}</strong>
            </div>
            {quote.clients.cuit && (
              <div>
                <span className="text-gray-500">CUIT:</span> {quote.clients.cuit}
              </div>
            )}
            {quote.clients.address && (
              <div>
                <span className="text-gray-500">Dirección:</span> {quote.clients.address}
              </div>
            )}
            {quote.clients.city && (
              <div>
                <span className="text-gray-500">Localidad:</span> {quote.clients.city}
                {quote.clients.province && `, ${quote.clients.province}`}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Technical Specs */}
      <div className="mb-6">
        <h3 className="font-bold text-gray-700 mb-2 border-b pb-1">ESPECIFICACIONES TÉCNICAS</h3>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Longitud Campo:</span>
              <span className="font-mono">{quote.total_length_m}m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Longitud Estructura:</span>
              <span className="font-mono">{quote.total_length_ft?.toFixed(0)} ft</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Cantidad Tramos:</span>
              <span className="font-mono">{quote.spans?.length || 0}</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Área Bajo Estructura:</span>
              <span className="font-mono">{quote.area_under_structure_ha} Ha</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Área Bajo Cañón:</span>
              <span className="font-mono">{quote.area_under_gun_ha} Ha</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Área Total:</span>
              <span className="font-mono">{quote.total_area_ha} Ha</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Caudal:</span>
              <span className="font-mono">{quote.flow_rate_m3h} m³/h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Presión Trabajo:</span>
              <span className="font-mono">{quote.pressure_psi} PSI</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Potencia:</span>
              <span className="font-mono">{quote.power_kw} KW</span>
            </div>
          </div>
        </div>
      </div>

      {/* Equipment Config */}
      <div className="mb-6">
        <h3 className="font-bold text-gray-700 mb-2 border-b pb-1">CONFIGURACIÓN DEL EQUIPO</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Tipo Equipo:</span>
              <span>{quote.equipment_type === "fixed" ? "Fijo" : "Móvil"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Pirámide:</span>
              <span>{quote.pyramid_size}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Panel de Control:</span>
              <span>{quote.control_panel}</span>
            </div>
            {quote.telemetry && (
              <div className="flex justify-between">
                <span className="text-gray-500">Telemetría:</span>
                <span>{quote.telemetry}</span>
              </div>
            )}
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Tipo Aspersor:</span>
              <span>{quote.sprinkler_type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Medida Rueda:</span>
              <span>{quote.wheel_size}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Alineación:</span>
              <span>{quote.alignment_type === "long" ? "Larga Distancia" : "Por Cable"}</span>
            </div>
            {quote.end_gun && (
              <div className="flex justify-between">
                <span className="text-gray-500">Cañón Final:</span>
                <span>{quote.end_gun}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Items Table */}
      {quote.items && quote.items.length > 0 && (
        <div className="mb-6">
          <h3 className="font-bold text-gray-700 mb-2 border-b pb-1">DETALLE DE PRODUCTOS</h3>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 text-left">Código</th>
                <th className="p-2 text-left">Descripción</th>
                <th className="p-2 text-center">Cant.</th>
                <th className="p-2 text-right">P. Lista</th>
                <th className="p-2 text-right">Desc.</th>
                <th className="p-2 text-right">P. Neto</th>
              </tr>
            </thead>
            <tbody>
              {quote.items.map((item: any, index: number) => (
                <tr key={item.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="p-2 font-mono">{item.part_number}</td>
                  <td className="p-2">{item.description}</td>
                  <td className="p-2 text-center">{item.quantity}</td>
                  <td className="p-2 text-right font-mono">{formatPrice(item.list_price_usd)}</td>
                  <td className="p-2 text-right">{item.discount_percent}%</td>
                  <td className="p-2 text-right font-mono">{formatPrice(item.extended_net_usd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Totals */}
      <div className="mb-6 flex justify-end">
        <div className="w-64 space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Total Lista USD:</span>
            <span className="font-mono">{formatPrice(Number(quote.total_list_usd))}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Descuento:</span>
            <span className="font-mono text-green-700">
              -{formatPrice(Number(quote.total_list_usd) - Number(quote.total_net_usd))}
            </span>
          </div>
          <div className="flex justify-between border-t pt-1">
            <span className="text-gray-500">Total Neto USD:</span>
            <span className="font-mono">{formatPrice(Number(quote.total_net_usd))}</span>
          </div>
          {quote.freight_usd && (
            <div className="flex justify-between">
              <span className="text-gray-500">Flete:</span>
              <span className="font-mono">{formatPrice(Number(quote.freight_usd))}</span>
            </div>
          )}
          {quote.installation_usd && (
            <div className="flex justify-between">
              <span className="text-gray-500">Armado:</span>
              <span className="font-mono">{formatPrice(Number(quote.installation_usd))}</span>
            </div>
          )}
          <div className="flex justify-between border-t-2 border-gray-800 pt-2 font-bold text-base">
            <span>TOTAL:</span>
            <span className="font-mono">{formatPrice(Number(quote.grand_total_usd))}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="text-xs text-gray-500 border-t pt-4">
        <p className="font-bold mb-1">NOTAS:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Precios expresados en dólares estadounidenses (USD)</li>
          <li>IVA Equipo: 10.5% | IVA Flete/Armado: 21%</li>
          <li>Validez de la cotización: 30 días</li>
          <li>Condiciones de pago: A convenir</li>
        </ul>
      </div>

      {/* Footer */}
      {/* <div className="absolute bottom-8 left-8 right-8 text-xs text-gray-400 text-center border-t pt-4">
        IRRI-AR - Sistema de Cotizaciones | www.irri-ar.com.ar
      </div> */}
    </div>
  )
})

QuotePDF.displayName = "QuotePDF"
