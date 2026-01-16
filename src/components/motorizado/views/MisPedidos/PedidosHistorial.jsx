import React, { useEffect, useState } from "react";
import { usePedidoMotoStore } from "../../../../context/misPedidosStore/usePedidoMotoStore";
import dayjs from "dayjs";

// Iconos simples (puedes usar lucide-react o heroicons si están instalados, aquí uso emojis/svg inline para asegurar compatibilidad)
const CopyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
);

function PedidosHistorial() {
  const historial = usePedidoMotoStore((s) => s.historial);
  const cargarHistorial = usePedidoMotoStore((s) => s.cargarHistorial);
  const loading = usePedidoMotoStore((s) => s.loadingAction);

  const [filtro, setFiltro] = useState("hoy");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  useEffect(() => {
    aplicarFiltro(filtro);
  }, []);

  const aplicarFiltro = (tipo) => {
    setFiltro(tipo);
    let start = "";
    let end = "";

    const today = dayjs();

    if (tipo === "hoy") {
      start = today.format("YYYY-MM-DD");
    } else if (tipo === "ayer") {
      start = today.subtract(1, "day").format("YYYY-MM-DD");
      end = today.subtract(1, "day").format("YYYY-MM-DD");
    } else if (tipo === "semana") {
      start = today.subtract(7, "day").format("YYYY-MM-DD");
    } else if (tipo === "mes") {
      start = today.startOf("month").format("YYYY-MM-DD");
    }

    if (tipo === "custom") {
      start = fechaInicio;
      end = fechaFin;
    }

    cargarHistorial({ fechaInicio: start, fechaFin: end });
  };

  const copiarId = (id) => {
    navigator.clipboard.writeText(id);
    // Idealmente usar toast
    alert("ID copiado al portapapeles");
  };

  return (
    <div className="p-4 pb-24 bg-gray-50 min-h-screen">
      <h3 className="font-bold text-xl mb-6 text-center text-gray-800">📜 Historial de Entregas</h3>

      {/* FILTROS RÁPIDOS */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 hide-scroll">
        {[
          { key: "hoy", label: "Hoy" },
          { key: "ayer", label: "Ayer" },
          { key: "semana", label: "7 días" },
          { key: "mes", label: "Mes" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => aplicarFiltro(f.key)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all shadow-sm ${filtro === f.key
              ? "bg-blue-600 text-white shadow-blue-200"
              : "bg-white text-gray-600 border border-gray-100 hover:bg-gray-50"
              }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* RANGO CUSTOM */}
      <div className="flex gap-2 mb-6 bg-white p-3 rounded-xl shadow-sm border border-gray-100">
        <input
          type="date"
          className="border p-2 rounded-lg text-xs w-full bg-gray-50"
          value={fechaInicio}
          onChange={(e) => setFechaInicio(e.target.value)}
        />
        <input
          type="date"
          className="border p-2 rounded-lg text-xs w-full bg-gray-50"
          value={fechaFin}
          onChange={(e) => setFechaFin(e.target.value)}
        />
        <button
          onClick={() => aplicarFiltro("custom")}
          className="bg-blue-600 text-white px-4 rounded-lg shadow-md hover:bg-blue-700 transition"
        >
          🔍
        </button>
      </div>

      {/* LISTA DE TARJETAS */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-40 bg-gray-200 rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : historial.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl bg-white">
          <span className="text-4xl mb-2">📦</span>
          <p>No hay entregas en este rango.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {historial.map((pedido) => {
            const isEntregado = pedido.estado === "ENTREGADO";
            const shortId = `#${pedido.id.slice(0, 4).toUpperCase()}`;

            return (
              <div
                key={pedido.id}
                className={`border rounded-xl shadow-sm bg-white relative overflow-hidden transition-transform active:scale-[0.99] ${!isEntregado ? "border-red-100 bg-red-50/30" : "border-gray-100"
                  }`}
              >
                {/* CABECERA: ID Y FECHA */}
                <div className="flex justify-between items-start p-4 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-gray-800 text-lg tracking-tight">
                      {shortId}
                    </span>
                    <button
                      onClick={() => copiarId(pedido.id)}
                      className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                      title="Copiar ID completo"
                    >
                      <CopyIcon />
                    </button>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${isEntregado
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                      }`}>
                      {isEntregado ? "✅ Entregado" : "❌ Cancelado"}
                    </span>
                    <div className="text-[10px] text-gray-400 mt-1 font-medium">
                      {dayjs(pedido.createdAt).format("DD MMM • HH:mm a")}
                    </div>
                  </div>
                </div>

                {/* DETALLES DEL CLIENTE */}
                <div className="px-4 py-2">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 min-w-[32px] h-[32px] rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs">
                      👤
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        {pedido.cliente?.name} {pedido.cliente?.surname || ""}
                      </p>
                      {pedido.direccionTexto && (
                        <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                          📍 {pedido.direccionTexto}
                        </p>
                      )}
                      {pedido.latCliente && pedido.lngCliente && (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${pedido.latCliente},${pedido.lngCliente}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] text-blue-500 hover:underline font-medium block mt-1"
                        >
                          Ver en mapa ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* MOTIVO CANCELACIÓN */}
                {!isEntregado && pedido.motivoCancelacion && (
                  <div className="mx-4 mt-2 px-3 py-2 bg-red-50 rounded-lg border border-red-100">
                    <p className="text-xs text-red-700">
                      <span className="font-bold">Motivo:</span> {pedido.motivoCancelacion}
                    </p>
                  </div>
                )}

                <hr className="my-3 border-gray-100 mx-4" />

                {/* INFORMACIÓN ECONÓMICA (CLAVE PARA MOTORIZADO) */}
                <div className="mx-4 mb-4 bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <div className="grid grid-cols-2 gap-4">
                    {/* GANANCIA MOTORIZADO */}
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-1">
                        Tu Ganancia (80%)
                      </span>
                      <span className={`text-xl font-extrabold ${isEntregado ? "text-green-600" : "text-gray-400 line-through"}`}>
                        ${pedido.gananciaEstimada}
                      </span>
                      <div className="mt-1 flex items-center gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${isEntregado ? "bg-green-500" : "bg-gray-400"}`}></span>
                        <span className="text-[10px] font-medium text-gray-500">
                          {isEntregado ? "Acreditado en Billetera" : "No acreditado"}
                        </span>
                      </div>
                    </div>

                    {/* COMISIÓN APP + TOTAL ENVÍO */}
                    <div className="flex flex-col items-end justify-center border-l border-gray-200 pl-4">
                      <div className="text-right mb-1">
                        <span className="text-[10px] text-gray-400 block">Comisión App (20%)</span>
                        <span className="text-xs font-medium text-gray-600">${pedido.comisionApp}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 block">Total Envío</span>
                        <span className="text-xs font-bold text-gray-800">${pedido.costoEnvio}</span>
                      </div>
                    </div>
                  </div>

                  {/* TOTAL PEDIDO (SECUNDARIO) */}
                  <div className="mt-3 pt-2 border-t border-gray-200 flex justify-between items-center text-xs text-gray-400">
                    <span>Valor total del pedido (productos)</span>
                    <span>${pedido.total}</span>
                  </div>
                </div>

              </div>
            )
          })}
        </div>
      )}
    </div>
  );
}

export default PedidosHistorial;
