import React, { useEffect, useState } from "react";
import { apiBusiness } from "../../../context/business/AuthBusiness";
import Swal from "sweetalert2";
import { useOutletContext } from "react-router-dom";

const PendingOrders = () => {
    const { businessId, refreshTrigger } = useOutletContext();
    const [orders, setOrders] = useState([]);

    const fetchPendingOrders = async () => {
        try {
            // Fetch ONLY pending orders
            // My backend change returns { orders, total... } but if I didn't enforce pagination on this specific call...
            // Wait, my backend implementation ALWAYS returns paginated structure now.
            // let's check controller. 
            // Controller defaults page=1, limit=10.
            // But for PENDING orders, we probably want ALL of them or a large limit?
            // "Mostrar únicamente pedidos en estado Pendiente... Esta sección debe ser: Visible, Prioritaria".
            // I should probably request a large limit for Pending to show all.
            const { data: res } = await apiBusiness.get(`/${businessId}/orders?status=PENDIENTE&limit=50`);
            setOrders(res.orders || []);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (businessId) fetchPendingOrders();
    }, [businessId, refreshTrigger]);

    const handleAccept = async (orderId) => {
        try {
            await apiBusiness.patch(`/${businessId}/orders/${orderId}/status`, { status: "PREPARANDO" });
            fetchPendingOrders(); // Will also trigger parent update likely via socket but manual helps
            Swal.fire({
                icon: 'success',
                title: 'Pedido Aceptado',
                showConfirmButton: false,
                timer: 1500
            });
        } catch (error) {
            Swal.fire("Error", "No se pudo aceptar el pedido", "error");
        }
    };

    const handleReject = (orderId) => {
        Swal.fire({
            title: 'Rechazar Pedido',
            input: 'text',
            inputLabel: 'Motivo de rechazo',
            inputPlaceholder: 'Ej: Sin stock...',
            showCancelButton: true,
            confirmButtonText: 'Rechazar',
            confirmButtonColor: '#ef4444',
            cancelButtonText: 'Cancelar',
            inputValidator: (value) => {
                if (!value) return 'Debes escribir un motivo';
            }
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await apiBusiness.patch(`/${businessId}/orders/${orderId}/status`, {
                        status: "CANCELADO",
                        motivoCancelacion: result.value
                    });
                    fetchPendingOrders();
                    Swal.fire("Rechazado", "El pedido ha sido cancelado", "success");
                } catch (error) {
                    Swal.fire("Error", "No se pudo rechazar el pedido", "error");
                }
            }
        });
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 1500,
            timerProgressBar: true
        });
        Toast.fire({ icon: 'success', title: 'Código copiado' });
    };

    if (orders.length === 0) return (
        <div className="p-8 bg-gray-800/50 rounded-lg border border-dashed border-gray-700 text-center text-gray-500">
            <p className="font-medium">Todo al día. No hay pedidos pendientes.</p>
        </div>
    );

    return (
        <div className="mb-10 animate-fade-in p-6">
            <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-yellow-500 animate-pulse"></div>
                <h2 className="text-2xl font-bold text-white">Pedidos Pendientes ({orders.length})</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {orders.map(order => {
                    // Calculate products total (ignoring shipping/commission if included in total but requested 'products only')
                    // Assuming 'subtotal' in products sums up to product total.
                    const productsTotal = order.productos?.reduce((acc, curr) => acc + Number(curr.subtotal), 0) || 0;

                    return (
                        <div key={order.id} className="bg-gray-800 border-l-4 border-yellow-500 rounded-lg p-5 shadow-lg relative flex flex-col h-full">
                            {/* Header: Payment Method & Time */}
                            <div className="flex justify-between items-start mb-3">
                                <span className={`text-xs px-2 py-1 rounded font-bold uppercase tracking-wider ${order.metodoPago === 'EFECTIVO'
                                        ? 'bg-green-900/80 text-green-300 border border-green-700'
                                        : 'bg-blue-900/80 text-blue-300 border border-blue-700'
                                    }`}>
                                    {order.metodoPago === 'EFECTIVO' ? '💵 Efectivo' : '🔁 Transferencia'}
                                </span>
                                <span className="text-gray-400 text-xs font-mono bg-gray-900 px-2 py-1 rounded">
                                    {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                </span>
                            </div>

                            {/* Code Section */}
                            <div className="bg-gray-900 rounded p-2 mb-3 flex justify-between items-center border border-gray-700">
                                <span className="text-gray-300 font-mono text-sm">
                                    Code: <span className="font-bold text-white">...{order.id.slice(-4)}</span>
                                </span>
                                <button
                                    onClick={() => copyToClipboard(order.id)}
                                    className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white px-2 py-1 rounded transition-colors border border-gray-600"
                                    title="Copiar código completo"
                                >
                                    Copiar
                                </button>
                            </div>

                            {/* Product List */}
                            <div className="flex-1 bg-gray-900/50 rounded p-3 mb-4 overflow-y-auto max-h-48 custom-scrollbar">
                                <table className="w-full text-sm">
                                    <thead className="text-left text-gray-500 text-xs uppercase border-b border-gray-800">
                                        <tr>
                                            <th className="pb-1">Cant</th>
                                            <th className="pb-1">Desc</th>
                                            <th className="pb-1 text-right">Sub</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-800">
                                        {order.productos?.map((p, idx) => (
                                            <tr key={idx} className="text-gray-300">
                                                <td className="py-2 font-bold text-yellow-500 w-10">{p.cantidad}x</td>
                                                <td className="py-2">{p.producto?.nombre}</td>
                                                <td className="py-2 text-right text-gray-400 font-mono">${Number(p.subtotal).toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Total Footer */}
                            <div className="flex justify-between items-center mb-4 border-t border-gray-700 pt-3">
                                <span className="text-gray-400 text-sm font-medium">Total Productos:</span>
                                <span className="text-2xl font-bold text-white">${productsTotal.toFixed(2)}</span>
                            </div>

                            {/* Actions */}
                            <div className="grid grid-cols-2 gap-3 mt-auto">
                                <button
                                    onClick={() => handleAccept(order.id)}
                                    className="bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg font-bold transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-green-900/20"
                                >
                                    Aceptar
                                </button>
                                <button
                                    onClick={() => handleReject(order.id)}
                                    className="bg-gray-700 hover:bg-red-600/20 hover:text-red-400 text-gray-300 border border-gray-600 hover:border-red-500/50 py-2.5 rounded-lg font-bold transition-all hover:scale-[1.02] active:scale-95"
                                >
                                    Rechazar
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default PendingOrders;
