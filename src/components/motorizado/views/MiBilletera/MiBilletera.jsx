import React, { useState, useEffect } from 'react'
import TransaccionItem from './TransaccionItem';
import { usePedidoMotoStore } from "../../../../context/misPedidosStore/usePedidoMotoStore";
import dayjs from 'dayjs';

function MiBilletera() {
    const [activeSubTab, setActiveSubTab] = useState('resumen');

    // Store
    const billetera = usePedidoMotoStore(s => s.billetera);
    const cargarBilletera = usePedidoMotoStore(s => s.cargarBilletera);
    const guardarDatosBancarios = usePedidoMotoStore(s => s.guardarDatosBancarios);
    const solicitarRetiro = usePedidoMotoStore(s => s.solicitarRetiro);
    const loading = usePedidoMotoStore(s => s.loadingAction);

    // Modals
    const [showBancoModal, setShowBancoModal] = useState(false);
    const [showRetiroModal, setShowRetiroModal] = useState(false);

    // Forms
    const [bancoForm, setBancoForm] = useState({
        banco: '', tipo: 'Ahorros', numero: '', titular: '', identificacion: ''
    });
    const [montoRetiro, setMontoRetiro] = useState('');

    useEffect(() => {
        cargarBilletera();
    }, []);

    // Cargar datos bancarios al formulario cuando llegan
    useEffect(() => {
        if (billetera?.datosBancarios) {
            setBancoForm({
                banco: billetera.datosBancarios.banco || '',
                tipo: billetera.datosBancarios.tipo || 'Ahorros',
                numero: billetera.datosBancarios.numero || '',
                titular: billetera.datosBancarios.titular || '',
                identificacion: billetera.datosBancarios.identificacion || '',
            });
        }
    }, [billetera]);

    const handleGuardarBanco = async (e) => {
        e.preventDefault();
        try {
            await guardarDatosBancarios(bancoForm);
            alert("Datos bancarios guardados correctamente");
            setShowBancoModal(false);
        } catch (error) {
            alert("Error al guardar datos");
        }
    };

    const handleSolicitarRetiro = async (e) => {
        e.preventDefault();
        if (!montoRetiro || Number(montoRetiro) < 5) return alert("Monto mínimo $5.00");
        try {
            await solicitarRetiro(montoRetiro);
            alert("Solicitud enviada con éxito");
            setShowRetiroModal(false);
            setMontoRetiro('');
        } catch (error) {
            alert(error.message);
        }
    };

    const hasDatosBancarios = billetera?.datosBancarios?.numero;

    const renderSubContent = () => {
        if (activeSubTab === 'resumen') {
            return (
                <div className="p-4 space-y-6">
                    {/* 1. Saldo Total Destacado */}
                    <div className="bg-gradient-to-br from-blue-900 to-blue-700 text-white p-6 rounded-2xl shadow-xl text-center relative overflow-hidden">
                        <div className="relative z-10">
                            <p className="text-blue-100 text-sm font-medium tracking-wide uppercase">Saldo Disponible</p>
                            <h3 className="text-5xl font-extrabold mt-2 mb-1 tracking-tight">
                                ${(Number(billetera?.saldo) || 0).toFixed(2)}
                            </h3>
                            <p className="text-xs text-blue-200">Actualizado al instante</p>
                        </div>
                        {/* Decoración fondo */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-5 rounded-full -ml-10 -mb-10"></div>
                    </div>

                    {/* 2. Acciones Rápidas */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => setShowBancoModal(true)}
                            className="flex flex-col items-center justify-center p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-95"
                        >
                            <span className="text-2xl mb-2">🏦</span>
                            <span className="text-sm font-bold text-gray-700">Datos Bancarios</span>
                            <span className="text-[10px] text-gray-400 mt-1">
                                {hasDatosBancarios ? 'Configurado ✅' : 'Sin configurar ⚠️'}
                            </span>
                        </button>

                        <button
                            onClick={() => setShowRetiroModal(true)}
                            className={`flex flex-col items-center justify-center p-4 rounded-xl shadow-sm transition-all active:scale-95 border border-transparent ${hasDatosBancarios ? 'bg-green-50 hover:bg-green-100 border-green-100' : 'bg-gray-50 border-gray-100 opacity-75'
                                }`}
                        >
                            <span className="text-2xl mb-2">💸</span>
                            <span className="text-sm font-bold text-gray-700">Retirar Dinero</span>
                            <span className="text-[10px] text-gray-400 mt-1">Mínimo $5.00</span>
                        </button>
                    </div>

                    {/* 3. Info Rápida */}
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                        <h4 className="font-bold text-blue-800 text-sm mb-2">ℹ️ Información</h4>
                        <ul className="text-xs text-blue-700 space-y-1.5 list-disc pl-4">
                            <li>El 80% del valor del envío se acredita automáticamente al entregar.</li>
                            <li>Los retiros se procesan en 24-48 horas hábiles.</li>
                            <li>Mantén tus datos bancarios actualizados.</li>
                        </ul>
                    </div>
                </div>
            );
        } else if (activeSubTab === 'transacciones') {
            return (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mx-4">
                    {(!billetera?.transacciones || billetera.transacciones.length === 0) && (
                        <div className="p-10 text-center text-gray-400 flex flex-col items-center">
                            <span className="text-4xl mb-3">📭</span>
                            <p>No hay movimientos registrados aún.</p>
                        </div>
                    )}

                    {billetera?.transacciones?.map((tx) => (
                        <TransaccionItem
                            key={tx.id}
                            transaction={tx}
                        />
                    ))}
                </div>
            );
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50">
            {/* Título de la sección */}
            <div className="p-4 bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
                <h2 className="text-xl font-extrabold text-gray-800">Mi Billetera</h2>
            </div>

            {/* CONTENIDO CENTRAL */}
            <div className="pb-24 flex-grow overflow-y-auto pt-2">
                {renderSubContent()}
            </div>

            {/* NAVEGACIÓN INFERIOR (Subtabs) */}
            <div className="fixed bottom-0 left-0 right-0 max-w-sm mx-auto bg-white border-t border-gray-200 p-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
                <div className="flex justify-center space-x-2">
                    {[{ k: 'resumen', n: 'Resumen' }, { k: 'transacciones', n: 'Transacciones' }].map((tab) => (
                        <button
                            key={tab.k}
                            onClick={() => setActiveSubTab(tab.k)}
                            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${activeSubTab === tab.k
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                                : 'text-gray-500 hover:bg-gray-50'
                                }`}
                        >
                            {tab.n}
                        </button>
                    ))}
                </div>
            </div>

            {/* MODAL DATOS BANCARIOS */}
            {showBancoModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn">
                    <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl">
                        <h3 className="text-lg font-bold mb-4">🏦 Datos Bancarios</h3>
                        <form onSubmit={handleGuardarBanco} className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-gray-600">Banco</label>
                                <select
                                    className="w-full border p-2 rounded-lg bg-gray-50"
                                    value={bancoForm.banco}
                                    onChange={e => setBancoForm({ ...bancoForm, banco: e.target.value })}
                                    required
                                >
                                    <option value="">Selecciona tu banco</option>
                                    <option value="Pichincha">Banco Pichincha</option>
                                    <option value="Guayaquil">Banco Guayaquil</option>
                                    <option value="Pacifico">Banco del Pacífico</option>
                                    <option value="Produbanco">Produbanco</option>
                                    <option value="Internacional">Banco Internacional</option>
                                    <option value="Bolivariano">Banco Bolivariano</option>
                                    <option value="Otro">Otro</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-600">Tipo de Cuenta</label>
                                <select
                                    className="w-full border p-2 rounded-lg bg-gray-50"
                                    value={bancoForm.tipo}
                                    onChange={e => setBancoForm({ ...bancoForm, tipo: e.target.value })}
                                >
                                    <option value="Ahorros">Ahorros</option>
                                    <option value="Corriente">Corriente</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-600">Número de Cuenta</label>
                                <input
                                    type="text"
                                    className="w-full border p-2 rounded-lg bg-gray-50"
                                    value={bancoForm.numero}
                                    onChange={e => setBancoForm({ ...bancoForm, numero: e.target.value })}
                                    placeholder="Ej: 220550..."
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-600">Titular</label>
                                <input
                                    type="text"
                                    className="w-full border p-2 rounded-lg bg-gray-50"
                                    value={bancoForm.titular}
                                    onChange={e => setBancoForm({ ...bancoForm, titular: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-600">C.I. / RUC</label>
                                <input
                                    type="text"
                                    className="w-full border p-2 rounded-lg bg-gray-50"
                                    value={bancoForm.identificacion}
                                    onChange={e => setBancoForm({ ...bancoForm, identificacion: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button type="button" onClick={() => setShowBancoModal(false)} className="flex-1 py-2 rounded-xl border border-gray-200 text-gray-600 font-bold">Cancelar</button>
                                <button type="submit" className="flex-1 py-2 rounded-xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-200">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL RETIRO */}
            {showRetiroModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fadeIn">
                    <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl">
                        <div className="text-center mb-4">
                            <span className="text-4xl">💸</span>
                            <h3 className="text-xl font-extrabold mt-2">Solicitar Retiro</h3>
                            <p className="text-xs text-gray-500">El dinero será transferido a tu cuenta.</p>
                        </div>

                        {!hasDatosBancarios ? (
                            <div className="text-center">
                                <p className="text-red-500 text-sm font-bold mb-4">⚠️ Debes configurar tus datos bancarios primero.</p>
                                <button onClick={() => { setShowRetiroModal(false); setShowBancoModal(true); }} className="w-full py-2 bg-gray-100 rounded-lg font-bold">Ir a Configurar</button>
                            </div>
                        ) : (
                            <form onSubmit={handleSolicitarRetiro} className="space-y-4">
                                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                                    <p className="text-xs text-gray-500 mb-1">Cuenta destino:</p>
                                    <p className="font-bold text-sm text-gray-800">{bancoForm.banco} - {bancoForm.numero}</p>
                                    <p className="text-xs text-gray-600">{bancoForm.titular}</p>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-gray-600">Monto a retirar ($)</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                                        <input
                                            type="number"
                                            className="w-full border-2 border-green-100 p-2 pl-6 rounded-xl bg-white text-lg font-bold text-green-700 focus:border-green-500 outline-none"
                                            value={montoRetiro}
                                            onChange={e => setMontoRetiro(e.target.value)}
                                            placeholder="0.00"
                                            min="5"
                                            step="0.01"
                                            required
                                        />
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-1 text-right">Saldo disponible: ${(Number(billetera?.saldo) || 0).toFixed(2)}</p>
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <button type="button" onClick={() => setShowRetiroModal(false)} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-bold">Cancelar</button>
                                    <button type="submit" disabled={loading} className="flex-1 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold shadow-lg shadow-green-200 transition-all">
                                        {loading ? 'Procesando...' : 'Confirmar Retiro'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}

            <style jsx="true">{`
                .animate-fadeIn {
                    animation: fadeIn 0.2s ease-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>
    )
}

export default MiBilletera