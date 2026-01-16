import React, { useState } from 'react';
import dayjs from 'dayjs';

// Helpers para estilos
const getStatusBadge = (estado) => {
    switch (estado) {
        case 'COMPLETADA': return <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Completada ✅</span>;
        case 'PENDIENTE': return <span className="text-[10px] bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-bold">Pendiente ⏳</span>;
        case 'RECHAZADA': return <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold">Rechazada ❌</span>;
        default: return <span className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-bold">{estado}</span>;
    }
};

const CopyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2-2v1"></path></svg>
);

function TransaccionItem({ transaction }) {
    const [expanded, setExpanded] = useState(false);

    // Extracción de datos
    const { monto, descripcion, tipo, estado, saldoAnterior, saldoNuevo, createdAt, pedido, detalles } = transaction;

    // Formatos visuales
    const isIngreso = Number(monto) >= 0;
    const montoFormatted = `${isIngreso ? '+' : ''}$${Number(monto).toFixed(2)}`;
    const montoClass = isIngreso ? 'text-green-600' : 'text-red-600';
    const icon = isIngreso ? '💰' : '💸';
    const bgColor = isIngreso ? 'bg-green-50' : 'bg-red-50';
    const fechaFormatted = dayjs(createdAt).format('DD MMM YYYY • HH:mm');

    // Datos del Pedido (si existe)
    const pedidoIdShort = pedido ? `#${pedido.id.slice(0, 8).toUpperCase()}` : null;
    const clienteNombre = pedido?.cliente ? `${pedido.cliente.name} ${pedido.cliente.surname}` : null;
    const costoEnvio = pedido ? Number(pedido.costoEnvio) : 0;
    const gananciaCalculada = costoEnvio * 0.8; // 80%

    // Copiar ID
    const copiarId = (e) => {
        e.stopPropagation();
        if (pedidoIdShort) {
            navigator.clipboard.writeText(pedidoIdShort.replace('#', ''));
            alert('ID de Pedido copiado');
        }
    };

    return (
        <div
            onClick={() => setExpanded(!expanded)}
            className={`border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-all cursor-pointer ${expanded ? 'bg-gray-50' : 'bg-white'}`}
        >
            {/* CABECERA (Siempre visible) */}
            <div className="p-4 flex justify-between items-start">
                <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-sm ${bgColor}`}>
                        {icon}
                    </div>

                    <div>
                        <div className="flex items-center gap-2">
                            <p className="font-bold text-gray-800 text-sm">{descripcion.split('#')[0]}</p>
                            {pedidoIdShort && (
                                <button onClick={copiarId} className="px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-xs hover:bg-gray-200 flex items-center gap-1 font-mono">
                                    {pedidoIdShort} <CopyIcon />
                                </button>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{fechaFormatted}</p>
                    </div>
                </div>

                <div className="flex flex-col items-end">
                    <span className={`font-extrabold text-sm ${montoClass}`}>
                        {montoFormatted}
                    </span>
                    <div className="mt-1">
                        {getStatusBadge(estado)}
                    </div>
                </div>
            </div>

            {/* DETALLES EXPANDIBLES (User request spec) */}
            {expanded && (
                <div className="px-4 pb-4 pt-0 text-xs text-gray-600 animate-fadeIn">
                    <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm space-y-3">

                        {/* 1. RELACIÓN CON EL PEDIDO */}
                        {pedido && (
                            <div className="pb-2 border-b border-gray-100">
                                <p className="font-bold text-gray-800 mb-1">📦 Detalle del Pedido</p>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <span className="text-gray-400 block text-[10px]">ID Pedido</span>
                                        <div className="flex items-center gap-1 font-mono font-medium">
                                            {pedidoIdShort} <button onClick={copiarId}><CopyIcon /></button>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-gray-400 block text-[10px]">Estado</span>
                                        <span className={`font-bold ${pedido.estado === 'ENTREGADO' ? 'text-green-600' : 'text-red-500'}`}>
                                            {pedido.estado}
                                        </span>
                                    </div>
                                    {clienteNombre && (
                                        <div className="col-span-2 mt-1">
                                            <span className="text-gray-400 block text-[10px]">Cliente</span>
                                            <span className="font-medium text-gray-800">{clienteNombre}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* 2. DETALLE ECONÓMICO (Solo ingresos por pedido) */}
                        {pedido && isIngreso && (
                            <div className="pb-2 border-b border-gray-100">
                                <p className="font-bold text-gray-800 mb-1">💰 Desglose de Ganancia</p>
                                <div className="flex justify-between items-center bg-gray-50 p-2 rounded">
                                    <span>Valor Envío (Cliente):</span>
                                    <span className="font-medium">${costoEnvio.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center mt-1 px-2">
                                    <span className="text-gray-500">Comisión App (20%):</span>
                                    <span className="text-gray-500">-${(costoEnvio * 0.2).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center mt-1 px-2 font-bold text-green-700">
                                    <span>Tu Ganancia (80%):</span>
                                    <span>${gananciaCalculada.toFixed(2)}</span>
                                </div>
                            </div>
                        )}

                        {/* 3. IMPACTO EN BILLETERA */}
                        <div>
                            <p className="font-bold text-gray-800 mb-1">📊 Impacto en Saldo</p>
                            <div className="flex justify-between text-[11px]">
                                <span>Saldo Anterior:</span>
                                <span>${Number(saldoAnterior || 0).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-[11px] font-bold mt-0.5">
                                <span>Saldo Nuevo:</span>
                                <span>${Number(saldoNuevo || 0).toFixed(2)}</span>
                            </div>
                        </div>

                        {/* 4. ORIGEN / DETALLES EXTRA (Para retiros) */}
                        {detalles && (
                            <div className="pt-2 border-t border-gray-100 mt-2">
                                <p className="font-bold text-gray-800 mb-1">📝 Detalles Adicionales</p>
                                <code className="block bg-gray-50 p-2 rounded text-[10px] break-all">
                                    {detalles}
                                </code>
                            </div>
                        )}

                    </div>
                </div>
            )}
        </div>
    )
}

export default TransaccionItem;