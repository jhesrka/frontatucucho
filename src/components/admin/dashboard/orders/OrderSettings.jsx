import { useState } from "react";
import Swal from "sweetalert2";
import { useAuthAdmin } from "../../../../context/admin/AuthAdmin";
import apiadmin from "../../../../services/apiadmin";

export default function OrderSettings() {
    const [days, setDays] = useState(20);
    const [loading, setLoading] = useState(false);
    const { tokenadmin } = useAuthAdmin();

    const handleSave = async () => {
        setLoading(true);
        try {
            // Endpoint que acabamos de crear: /api/pedidos/admin/config/retention
            await apiadmin.put(
                "/api/pedidos/admin/config/retention", // Nota: apiadmin tiene baseURL? verificar si se repite /api
                { days: Number(days) },
                { headers: { Authorization: `Bearer ${tokenadmin}` } }
            );
            Swal.fire("Guardado", "Configuración actualizada", "success");
        } catch (error) {
            console.error(error);
            Swal.fire("Error", "No se pudo actualizar la configuración", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow p-6 max-w-lg mx-auto mt-10 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                ⚙️ Configuración de Pedidos
            </h2>

            <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-100">
                <h3 className="font-semibold text-blue-800 mb-1">Purga Automática</h3>
                <p className="text-sm text-blue-700">
                    Los pedidos que estén EN ESTADO COMPLETADO o CANCELADO y tengan más de{" "}
                    <span className="font-bold">{days} días</span> de antigüedad serán eliminados automáticamente del sistema de forma permanente.
                </p>
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Días de retención de pedidos:
                </label>
                <div className="flex items-center gap-3">
                    <input
                        type="number"
                        min="1"
                        max="365"
                        value={days}
                        onChange={(e) => setDays(e.target.value)}
                        className="block w-24 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
                    />
                    <span className="text-gray-500 text-sm">días</span>
                </div>
            </div>

            <button
                onClick={handleSave}
                disabled={loading}
                className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                    }`}
            >
                {loading ? "Guardando..." : "Guardar Cambios"}
            </button>
        </div>
    );
}
