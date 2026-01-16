import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, useParams } from "react-router-dom";
import { useAuthBusiness } from "../../context/business/AuthBusiness";
import { useBusinessSocket } from "../../context/business/useBusinessSocket";
import Swal from "sweetalert2";

const BusinessLayout = () => {
    const { logoutBusiness, currentBusiness } = useAuthBusiness();
    const navigate = useNavigate();
    const { id } = useParams();
    const { socket } = useBusinessSocket();
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const triggerRefresh = () => setRefreshTrigger(prev => prev + 1);

    useEffect(() => {
        if (socket) {
            socket.on("nuevo_pedido", (pedido) => {
                const audio = new Audio('/notification.mp3');
                audio.play().catch(e => console.log("Audio play failed", e));

                Swal.fire({
                    title: '¡Nuevo Pedido!',
                    text: `Pedido #${pedido.id.slice(-6)} recibido`,
                    icon: 'info',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 5000
                });

                triggerRefresh();
            });

            socket.on("pedido_actualizado", () => {
                triggerRefresh();
            });

            return () => {
                socket.off("nuevo_pedido");
                socket.off("pedido_actualizado");
            };
        }
    }, [socket]);

    return (
        <div className="flex h-screen bg-gray-900 text-white overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-800 flex flex-col border-r border-gray-700">
                <div className="p-6 border-b border-gray-700 flex items-center gap-3">
                    <div className="text-2xl">🏪</div>
                    <h1 className="font-bold text-lg truncate">{currentBusiness?.nombre || "Mi Negocio"}</h1>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <button
                        onClick={() => navigate(`/business/dashboard/${id}`)}
                        className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-3"
                    >
                        <span>📊</span> Dashboard
                    </button>
                    <div>
                        <p className="px-4 text-xs font-bold text-gray-500 uppercase mb-2 mt-4">Pedidos</p>
                        <button
                            onClick={() => navigate(`/business/dashboard/${id}/orders/pending`)}
                            className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-3 text-yellow-300"
                        >
                            <span>⏳</span> Pendientes
                        </button>
                        <button
                            onClick={() => navigate(`/business/dashboard/${id}/orders/history`)}
                            className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-3 text-gray-300"
                        >
                            <span>📜</span> Historial
                        </button>
                    </div>
                    <button
                        onClick={() => navigate(`/business/dashboard/${id}/finance`)}
                        className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-3 border-t border-gray-700 mt-4"
                    >
                        <span>💰</span> Finanzas
                    </button>
                </nav>

                <div className="p-4 border-t border-gray-700">
                    <button
                        onClick={() => navigate("/business/select")}
                        className="w-full mb-2 px-4 py-2 text-sm bg-gray-700 hover:bg-gray-600 rounded text-center"
                    >
                        Cambiar Negocio
                    </button>
                    <button
                        onClick={() => logoutBusiness(navigate)}
                        className="w-full px-4 py-2 text-sm text-red-400 hover:text-red-300 rounded text-center"
                    >
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-gray-900 relative">
                <Outlet context={{ refreshTrigger, businessId: id }} />
            </main>
        </div>
    );
};

export default BusinessLayout;
