import React, { useState } from "react";
import { usePedidoMotoStore } from "../../../../context/misPedidosStore/usePedidoMotoStore";

function PedidoTarjeta({ pedido }) {
  const marcarEnCamino = usePedidoMotoStore((s) => s.marcarEnCamino);
  const entregarPedido = usePedidoMotoStore((s) => s.entregarPedido);
  const cancelarPedido = usePedidoMotoStore((s) => s.cancelarPedido);
  const loading = usePedidoMotoStore((s) => s.loadingAction);

  /* Estado para modals */
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState(null);
  const [motivo, setMotivo] = useState("");

  const CopyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2-2v1"></path></svg>
  );

  /* --- HANDLERS --- */
  const triggerConfirm = (type) => {
    if (type === 'EN_CAMINO') {
      setConfirmConfig({
        title: '📍 Marcar En Camino',
        msg: '¿Confirmas que ya recogiste el pedido del restaurante y vas hacia el cliente?',
        action: () => marcarEnCamino(pedido.id)
      });
      setShowConfirmModal(true);
    } else if (type === 'ENTREGADO') {
      setConfirmConfig({
        title: '✅ Confirmar Entrega',
        msg: '¿Confirmas que has entregado el pedido al cliente correctamente?',
        action: () => entregarPedido(pedido.id)
      });
      setShowConfirmModal(true);
    }
  };

  const executeConfirm = async () => {
    if (confirmConfig?.action) {
      await confirmConfig.action();
      setShowConfirmModal(false);
    }
  };

  const handleCancelar = async () => {
    if (!motivo.trim()) return;
    await cancelarPedido(pedido.id, motivo);
    setShowCancelModal(false);
  };

  const copiarId = () => {
    navigator.clipboard.writeText(pedido.id);
    alert("ID copiado");
  };

  const abrirMapa = (lat, lng) => {
    if (lat && lng) {
      window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
    } else {
      alert("Sin coordenadas");
    }
  };

  const contactarWhatsapp = (numero) => {
    if (!numero) return alert("Número no disponible");
    window.open(`https://wa.me/593${numero.slice(1)}`, '_blank');
  };

  const llamar = (numero) => {
    if (!numero) return alert("Número no disponible");
    window.open(`tel:${numero}`, '_self');
  };

  const isPreparando = pedido.estado === 'PREPARANDO_ASIGNADO';

  return (
    <>
      <div className="border border-gray-100 p-4 rounded-2xl shadow-sm bg-white hover:shadow-md transition-shadow">

        {/* --- VISTA: PREPARANDO_ASIGNADO (Solo Info Negocio) --- */}
        {isPreparando && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wide">
                Recogiendo Pedido
              </span>
              <button onClick={copiarId} className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded flex items-center gap-1 hover:bg-gray-200">
                #{pedido.id.slice(0, 8)} <CopyIcon />
              </button>
            </div>

            <div className="text-center py-2">
              <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">Restaurante</p>
              <h3 className="text-2xl font-extrabold text-gray-800 leading-tight">
                {pedido.negocio?.nombre || 'Nombre Restaurante'}
              </h3>
              {pedido.negocio?.direccionTexto && (
                <p className="text-sm text-gray-500 mt-1">{pedido.negocio.direccionTexto}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3">
              <button
                onClick={() => abrirMapa(pedido.negocio?.latitud, pedido.negocio?.longitud)}
                className="w-full py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl shadow-sm hover:bg-gray-50 flex justify-center items-center gap-2"
              >
                🗺️ Abrir en Mapa
              </button>

              <button
                disabled={loading}
                onClick={() => triggerConfirm('EN_CAMINO')}
                className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all flex justify-center items-center gap-2"
              >
                {loading ? '⏳ Procesando...' : '🏍️ Marcar En Camino'}
              </button>
            </div>
          </div>
        )}

        {/* --- VISTA: EN_CAMINO (Layout Completo) --- */}
        {!isPreparando && (
          <div className="space-y-4 pb-4">
            {/* 1. HEADER REORGANIZADO */}
            <div className="border-b border-gray-100 pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Restaurante</p>
                  <h3 className="text-lg font-extrabold text-gray-800 leading-tight mb-1">{pedido.negocio?.nombre}</h3>
                  <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wide inline-block">
                    {pedido.estado.replace('_', ' ')}
                  </span>
                </div>
                <button onClick={copiarId} className="text-xs text-gray-500 bg-gray-50 px-2 py-2 rounded-lg flex flex-col items-center gap-1 hover:bg-gray-100 border border-gray-200">
                  <span className="font-mono font-bold text-gray-700">#{pedido.id.slice(0, 8)}</span>
                  <span className="text-[10px] flex items-center gap-1"><CopyIcon /> Copiar</span>
                </button>
              </div>
            </div>

            {/* 2. DATOS DEL CLIENTE (Principal) */}
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Cliente</p>
              <h3 className="text-base font-bold text-gray-800 mb-2">{pedido.cliente?.name} {pedido.cliente?.surname}</h3>

              {/* Botones de Contacto Cliente */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  onClick={() => llamar(pedido.cliente?.whatsapp)}
                  className="py-2 px-1 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-50 flex justify-center items-center gap-1"
                >
                  📞 {pedido.cliente?.whatsapp || 'Llamar'}
                </button>
                <button
                  onClick={() => contactarWhatsapp(pedido.cliente?.whatsapp)}
                  className="py-2 px-1 bg-green-500 text-white rounded-lg text-xs font-bold hover:bg-green-600 flex justify-center items-center gap-1 shadow-green-200 shadow-sm"
                >
                  💬 WhatsApp
                </button>
              </div>
            </div>

            {/* 3. UBICACIÓN Y COBRO */}
            <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 grid grid-cols-3 gap-3 items-center">
              <div className="col-span-2">
                <button
                  onClick={() => abrirMapa(pedido.latCliente, pedido.lngCliente)}
                  className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-xs font-bold shadow-md hover:bg-blue-700 flex justify-center items-center gap-2"
                >
                  📍 Abrir Mapa Ubicación
                </button>
              </div>
              <div className="col-span-1 text-center bg-white p-2 rounded-lg shadow-sm border border-blue-100">
                <p className="text-[9px] text-gray-500 font-bold uppercase">Cobrar</p>
                <p className="font-extrabold text-lg text-green-700 leading-none">${Number(pedido.total).toFixed(2)}</p>
              </div>
            </div>

            {/* 4. CONTACTO RESTAURANTE (Secundario) */}
            <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg border border-gray-200">
              <span className="text-xl">🏪</span>
              <div className="flex-1">
                <p className="text-[10px] text-gray-400 font-bold uppercase">Dueño Restaurante</p>
                <p className="text-xs font-bold text-gray-700">{pedido.negocio?.usuario?.whatsapp || 'Sin número'}</p>
              </div>
              <button
                onClick={() => llamar(pedido.negocio?.usuario?.whatsapp)}
                className="px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-bold hover:bg-gray-100"
              >
                📞 Llamar
              </button>
            </div>

            {/* 5. ZONA DE ACCIONES (Footer seguro con márgenes) */}
            <div className="pt-4 pb-2">
              <button
                disabled={loading}
                onClick={() => triggerConfirm('ENTREGADO')}
                className="w-full py-4 bg-green-600 text-white rounded-xl font-extrabold text-base shadow-lg shadow-green-200 hover:bg-green-700 active:scale-95 transition-all flex items-center justify-center gap-2 mb-3"
              >
                {loading ? '⏳ Procesando...' : '📦 PEDIDO ENTREGADO'}
              </button>

              <div className="text-center px-4">
                <button
                  onClick={() => setShowCancelModal(true)}
                  className="w-full py-3 text-red-500 text-xs font-bold border border-red-100 rounded-xl hover:bg-red-50 transition-colors uppercase tracking-wide disabled:opacity-50"
                  disabled={loading}
                >
                  Cancelar pedido (Problemas)
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* --- MODALES --- */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-sm text-center">
            <h4 className="font-extrabold text-xl mb-2 text-gray-800">{confirmConfig?.title}</h4>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">{confirmConfig?.msg}</p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirmModal(false)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-600 hover:bg-gray-200">Cancelar</button>
              <button onClick={executeConfirm} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200">{loading ? '...' : 'Confirmar'}</button>
            </div>
          </div>
        </div>
      )}

      {showCancelModal && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="text-center mb-4"><span className="text-3xl">⚠️</span><h4 className="font-bold text-lg mt-2 text-gray-800">Cancelar Pedido</h4></div>
            <textarea className="w-full border p-3 rounded-xl mb-4 text-sm bg-gray-50" placeholder="Motivo..." value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={3} />
            <div className="flex gap-3">
              <button onClick={() => setShowCancelModal(false)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-600">Volver</button>
              <button disabled={!motivo.trim() || loading} onClick={handleCancelar} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 shadow-lg shadow-red-200">Confirmar</button>
            </div>
          </div>
        </div>
      )}

      <style jsx="true">{`
        .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </>
  );
}

export default PedidoTarjeta;
