import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { apiBusiness } from "../../../context/business/AuthBusiness";
import Swal from "sweetalert2";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const BusinessFinance = () => {
    const { businessId } = useOutletContext();
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(false);
    const [financeData, setFinanceData] = useState(null);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [paymentFile, setPaymentFile] = useState(null);

    const fetchFinance = async () => {
        setLoading(true);
        try {
            const res = await apiBusiness.get(`/${businessId}/finance?date=${selectedDate}`);
            setFinanceData(res.data);
        } catch (error) {
            console.error("Error fetching finance:", error);
            Swal.fire("Error", "No se pudo cargar el reporte financiero", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFinance();
    }, [selectedDate, businessId]);

    const handleDateChange = (days) => {
        const date = new Date(selectedDate);
        date.setDate(date.getDate() + days);
        setSelectedDate(date.toISOString().split('T')[0]);
    };

    const handleUploadPayment = async (e) => {
        e.preventDefault();
        if (!paymentFile) return Swal.fire("Error", "Debes seleccionar un archivo", "warning");

        const formData = new FormData();
        formData.append("file", paymentFile);
        formData.append("date", selectedDate);

        try {
            setLoading(true);
            await apiBusiness.post(`/${businessId}/finance/payment`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            Swal.fire("Éxito", "Comprobante subido correctamente", "success");
            setShowUploadModal(false);
            setPaymentFile(null);
            fetchFinance(); // Refresh
        } catch (error) {
            console.error("Error uploading payment:", error);
            Swal.fire("Error", "No se pudo subir el comprobante", "error");
        } finally {
            setLoading(false);
        }
    };

    if (loading && !financeData) return <div className="text-white p-8">Cargando reporte...</div>;

    const { detail, snapshot, orders } = financeData || {};
    const balance = detail?.balanceFinal || 0; // Positivo: Negocio debe pagar. Negativo: App debe pagar.
    const isBusinessDebt = balance > 0;
    const isAppDebt = balance < 0;
    const isSettled = balance === 0;

    return (
        <div className="p-6 bg-gray-900 min-h-screen text-white">
            {/* HERDER & DATE PICKER */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Finanzas y Reportes</h1>
                    <p className="text-gray-400 text-sm">Gestiona tus ingresos y pagos diarios</p>
                </div>
                <div className="flex items-center bg-gray-800 rounded-lg p-1 border border-gray-700">
                    <button
                        onClick={() => handleDateChange(-1)}
                        className="p-2 hover:bg-gray-700 rounded-md transition-colors"
                    >
                        ⬅️
                    </button>
                    <div className="mx-4 text-center">
                        <span className="block text-xs text-gray-500 uppercase font-bold">Viendo reporte del</span>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="bg-transparent text-white font-bold text-lg focus:outline-none"
                        />
                    </div>
                    <button
                        onClick={() => handleDateChange(1)}
                        className="p-2 hover:bg-gray-700 rounded-md transition-colors"
                    >
                        ➡️
                    </button>
                </div>
            </div>

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {/* Ventas Totales (Productos) */}
                <div className="bg-gradient-to-br from-blue-900/50 to-blue-800/30 p-4 rounded-xl border border-blue-700/50">
                    <h3 className="text-blue-200 text-sm font-semibold mb-1">🟦 Ventas Totales (Prod)</h3>
                    <p className="text-2xl font-bold">${Number(detail?.totalVendido || 0).toFixed(2)}</p>
                    <p className="text-xs text-blue-300/60 mt-1">Sin domicilios ni comisiones</p>
                </div>

                {/* Comisiones App */}
                <div className="bg-gradient-to-br from-yellow-900/50 to-yellow-800/30 p-4 rounded-xl border border-yellow-700/50">
                    <h3 className="text-yellow-200 text-sm font-semibold mb-1">🟨 Comisiones App</h3>
                    <p className="text-2xl font-bold">${Number(detail?.totalComision || 0).toFixed(2)}</p>
                    <p className="text-xs text-yellow-300/60 mt-1">Total acumulado del día</p>
                </div>

                {/* Efectivo Recibido */}
                <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                    <h3 className="text-gray-400 text-sm font-semibold mb-1">💵 Efectivo (Recibido)</h3>
                    <p className="text-2xl font-bold text-white">${Number(detail?.totalEfectivo || 0).toFixed(2)}</p>
                    <p className="text-xs text-gray-500 mt-1">Prod + Domicilio (App lo tiene)</p>
                </div>

                {/* Transferencia Recibida */}
                <div className="bg-gray-800 p-4 rounded-xl border border-gray-700">
                    <h3 className="text-gray-400 text-sm font-semibold mb-1">🔁 Transferencia (Recibida)</h3>
                    <p className="text-2xl font-bold text-white">${Number(detail?.totalTransferencia || 0).toFixed(2)}</p>
                    <p className="text-xs text-gray-500 mt-1">Prod + Domicilio (Tú lo tienes)</p>
                </div>
            </div>

            {/* BALANCE SECTION */}
            <div className={`rounded-2xl p-6 mb-8 border-2 transition-all ${snapshot?.estado === 'LIQUIDADO' ? 'bg-green-900/20 border-green-500/50' :
                snapshot?.estado === 'PAGADO' ? 'bg-blue-900/20 border-blue-500/50' :
                    isBusinessDebt ? 'bg-red-900/20 border-red-500/50' :
                        isAppDebt ? 'bg-indigo-900/20 border-indigo-500/50' : 'bg-gray-800 border-gray-700'
                }`}>
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex-1">
                        <h2 className="text-xl font-bold mb-2">⚖️ Balance del Día</h2>

                        {snapshot?.estado === 'LIQUIDADO' ? (
                            <div className="flex items-center gap-2 text-green-400">
                                <span className="text-2xl">✅</span>
                                <div>
                                    <p className="font-bold text-lg">Día Liquidado</p>
                                    <p className="text-sm opacity-80">No hay deudas pendientes.</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {isSettled && <p className="text-gray-300">Estamos a mano. Nadie debe nada hoy. 🤝</p>}
                                {isBusinessDebt && (
                                    <div>
                                        <p className="text-red-300 font-bold text-lg">Debes pagar a la App</p>
                                        <p className="text-4xl font-extrabold text-red-400 my-2">${Math.abs(balance).toFixed(2)}</p>
                                        <p className="text-sm text-red-200/60">Por comisiones y domicilios de cobros que retuviste.</p>
                                    </div>
                                )}
                                {isAppDebt && (
                                    <div>
                                        <p className="text-indigo-300 font-bold text-lg">La App te debe pagar</p>
                                        <p className="text-4xl font-extrabold text-indigo-400 my-2">${Math.abs(balance).toFixed(2)}</p>
                                        <p className="text-sm text-indigo-200/60">Recaudado por motorizados en efectivo.</p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    <div className="flex flex-col items-end gap-3">
                        <span className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider ${snapshot?.estado === 'LIQUIDADO' ? 'bg-green-500/20 text-green-400' :
                            snapshot?.estado === 'PAGADO' ? 'bg-blue-500/20 text-blue-400' :
                                'bg-yellow-500/20 text-yellow-400'
                            }`}>
                            Estado: {snapshot?.estado || 'PENDIENTE'}
                        </span>

                        {isBusinessDebt && snapshot?.estado !== 'LIQUIDADO' && snapshot?.estado !== 'PAGADO' && (
                            <button
                                onClick={() => setShowUploadModal(true)}
                                className="px-6 py-3 rounded-xl bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-bold shadow-lg shadow-green-900/50 flex items-center gap-2 transition-transform active:scale-95"
                            >
                                📤 Reportar Pago
                            </button>
                        )}

                        {snapshot?.comprobanteUrl && (
                            <a
                                href="#" // Here we would need a proper way to view, maybe a modal with the image key resolved? 
                                // For now just text
                                onClick={(e) => { e.preventDefault(); Swal.fire({ imageUrl: '#' /* TODO: Resolve URL */, title: 'Comprobante' }) }}
                                className="text-sm text-blue-400 hover:underline"
                            >
                                Ver comprobante subido
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* ORDERS TABLE */}
            <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-700 bg-gray-800/50">
                    <h3 className="font-bold text-lg">📦 Detalle de Pedidos</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-gray-400 text-xs uppercase bg-gray-700/30">
                                <th className="px-6 py-3 font-medium">ID / Hora</th>
                                <th className="px-6 py-3 font-medium">Total (Prod)</th>
                                <th className="px-6 py-3 font-medium">Pagado (Total)</th>
                                <th className="px-6 py-3 font-medium">Método</th>
                                <th className="px-6 py-3 font-medium">Comisión</th>
                                <th className="px-6 py-3 font-medium text-right">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {orders?.length > 0 ? orders.map(order => (
                                <tr key={order.id} className="hover:bg-gray-700/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-mono text-xs text-blue-300">{order.id.slice(0, 8)}...</div>
                                        <div className="text-xs text-gray-500">{format(new Date(order.createdAt), "hh:mm a", { locale: es })}</div>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-white">
                                        ${order.totalProductos.toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-gray-300 font-bold">${order.totalPagado.toFixed(2)}</span>
                                        <span className="text-xs text-gray-500 block">Inc. envio</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-0.5 rounded text-xs font-bold ${order.metodoPago === 'EFECTIVO' ? 'bg-green-900/50 text-green-400' : 'bg-purple-900/50 text-purple-400'
                                            }`}>
                                            {order.metodoPago === 'EFECTIVO' ? '💵 Efectivo' : '🔁 Transfer'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-400 text-sm">
                                        ${order.comision.toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${order.estado === 'COMPLETADO' || order.estado === 'ENTREGADO' ? 'text-green-400' : 'text-gray-400'
                                            }`}>
                                            {order.estado}
                                        </span>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500 italic">
                                        No hubo pedidos este día.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL UPLOAD */}
            {showUploadModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-gray-800 rounded-2xl w-full max-w-md p-6 border border-gray-700 shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">📤 Reportar Pago</h3>
                        <p className="text-gray-400 text-sm mb-6">
                            Sube una captura de la transferencia realizada a la cuenta de la App por el valor de <span className="text-white font-bold">${Math.abs(balance).toFixed(2)}</span>.
                        </p>

                        <form onSubmit={handleUploadPayment}>
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-300 mb-2">Comprobante (Imagen)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setPaymentFile(e.target.files[0])}
                                    className="block w-full text-sm text-gray-400
                                        file:mr-4 file:py-2 file:px-4
                                        file:rounded-full file:border-0
                                        file:text-sm file:font-semibold
                                        file:bg-blue-600 file:text-white
                                        hover:file:bg-blue-700"
                                />
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowUploadModal(false)}
                                    className="px-4 py-2 rounded-lg bg-gray-700 text-gray-300 hover:bg-gray-600"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={!paymentFile || loading}
                                    className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Subiendo...' : 'Confirmar Pago'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BusinessFinance;
