import React, { useEffect, useState } from "react";
import { useAuthBusiness, apiBusiness } from "../../context/business/AuthBusiness";
import { Link, useParams } from "react-router-dom";

const BusinessDashboard = () => {
    const { currentBusiness } = useAuthBusiness();
    const { id } = useParams();
    const [stats, setStats] = useState(null);

    useEffect(() => {
        // We could fetch today's basic stats here
        const fetchStats = async () => {
            try {
                const today = new Date().toISOString().split('T')[0];
                const { data } = await apiBusiness.get(`/${id}/finance?date=${today}`);
                setStats(data);
            } catch (error) {
                console.log("Error loading stats");
            }
        };
        if (id) fetchStats();
    }, [id]);

    return (
        <div className="p-8 text-white">
            <h1 className="text-3xl font-bold mb-4">Bienvenido, {currentBusiness?.nombre || "Negocio"} 👋</h1>
            <p className="text-gray-400 mb-8">Administra tus pedidos y finanzas desde aquí.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Link to="orders" className="block bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-xl hover:shadow-lg hover:shadow-blue-500/20 transition-all transform hover:-translate-y-1">
                    <div className="text-4xl mb-4">📦</div>
                    <h3 className="text-xl font-bold">Gestionar Pedidos</h3>
                    <p className="text-blue-200 text-sm mt-2">Ver pedidos pendientes y en preparación</p>
                </Link>

                <Link to="finance" className="block bg-gradient-to-br from-green-600 to-green-800 p-6 rounded-xl hover:shadow-lg hover:shadow-green-500/20 transition-all transform hover:-translate-y-1">
                    <div className="text-4xl mb-4">💰</div>
                    <h3 className="text-xl font-bold">Finanzas</h3>
                    <p className="text-green-200 text-sm mt-2">Revisar ventas, comisiones y balances</p>
                </Link>

                <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                    <h3 className="font-bold text-gray-400 text-sm mb-2">Ventas de Hoy</h3>
                    <p className="text-4xl font-bold text-white">
                        {stats?.detail ? `$${Number(stats.detail.totalVendido || 0).toFixed(2)}` : "..."}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                        {stats?.orders ? `${stats.orders.length} pedidos hoy` : "Cargando..."}
                    </p>
                </div>
            </div>

            <div className="mt-12 bg-gray-800 rounded-lg p-6 border border-gray-700">
                <h3 className="font-bold text-lg mb-4">Estado de Conexión</h3>
                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-green-400 text-sm">Sistema en línea y recibiendo pedidos</span>
                </div>
            </div>
        </div>
    );
};

export default BusinessDashboard;
