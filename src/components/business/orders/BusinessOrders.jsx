import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { useBusinessSocket } from "../../../context/business/useBusinessSocket";
import PendingOrders from "./PendingOrders";
import OrdersHistory from "./OrdersHistory";

const BusinessOrders = () => {
    const { id: businessId } = useParams();
    const { socket } = useBusinessSocket();
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const triggerRefresh = () => setRefreshTrigger(prev => prev + 1);

    useEffect(() => {
        if (socket) {
            socket.on("nuevo_pedido", (pedido) => {
                // Play notification sound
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
        <div className="p-6 max-w-7xl mx-auto">
            {/* Sección 1: Pedidos Pendientes (Prioridad) */}
            <PendingOrders businessId={businessId} refreshTrigger={refreshTrigger} />

            {/* Sección 2: Historial (Resto de pedidos) */}
            <OrdersHistory businessId={businessId} refreshTrigger={refreshTrigger} />
        </div>
    );
};

export default BusinessOrders;

