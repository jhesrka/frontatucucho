import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { StatusRecarga } from "../../../utils/statusRecarga";
import { useRechargeAdmin } from "../../../context/recargasAdmin/useRechargeAdmin";
import { RechargeCard } from "./RechargeCard";
import { CreatingPostAnimated } from "../../../utils";

export default function AdminRecargasFiltro() {
  const [estado, setEstado] = useState("");
  const [mostrarDatos, setMostrarDatos] = useState(false);
  const itemsPerPage = 9;

  const {
    filterByStatusAdmin,
    loadingFilterByStatus,
    errorFilterByStatus,
    clearErrorFilterByStatus,
    currentRechargePage,
    totalRechargePages,
    totalRechargeRequests,
    rechargeRequests,
    resetRechargeState
  } = useRechargeAdmin();

  // Transforma los datos de la API al formato que espera RechargeCard
  const transformRechargeData = (recharge) => {
    return {
      id: recharge.id,
      status: recharge.status,
      amount: Number(recharge.amount),
      bank_name: recharge.bank_name,
      receipt_number: recharge.receipt_number,
      transaction_date: recharge.transaction_date || recharge.created_at,
      created_at: recharge.created_at,
      resolved_at: recharge.resolved_at,
      receiptImage: recharge.receipt_image || recharge.receiptImage,
      user: {
        name: recharge.user?.name,
        surname: recharge.user?.surname,
        email: recharge.user?.email,
        photoperfil: recharge.user?.photoperfil,
        whatsapp: recharge.user?.whatsapp,
        status: recharge.user?.status
      }
    };
  };

  useEffect(() => {
    if (errorFilterByStatus) {
      Swal.fire({
        title: "Error",
        text: errorFilterByStatus,
        icon: "error",
        confirmButtonText: "Entendido",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      }).then(() => {
        clearErrorFilterByStatus();
      });
    }
  }, [errorFilterByStatus, clearErrorFilterByStatus]);

  const handleFiltrar = async (e) => {
    e?.preventDefault();
    if (!estado) {
      Swal.fire({
        title: "Atención",
        text: "Debes seleccionar un estado para filtrar",
        icon: "warning",
        confirmButtonText: "Entendido",
      });
      return;
    }

    try {
      setMostrarDatos(true);
      await resetRechargeState();
      await filterByStatusAdmin(estado, 1, itemsPerPage);
    } catch (error) {
      setMostrarDatos(false);
      console.error("Error al filtrar:", error);
    }
  };

  const handleCancelarFiltro = async () => {
    setEstado("");
    setMostrarDatos(false);
    await resetRechargeState();
  };

  const handlePageChange = async (newPage) => {
    if (newPage < 1 || newPage > totalRechargePages) return;
    await filterByStatusAdmin(estado, newPage, itemsPerPage);
  };

  // Debug: Verificar datos de paginación
  useEffect(() => {
    console.log("Estado paginación:", {
      currentPage: currentRechargePage,
      totalPages: totalRechargePages,
      totalItems: totalRechargeRequests,
      showingItems: rechargeRequests.length
    });
  }, [currentRechargePage, totalRechargePages, totalRechargeRequests, rechargeRequests]);

  return (
    <div className="p-4 rounded-xl bg-transparent">
      <h3 className="text-lg font-bold mb-4 text-center">Filtrar por estado</h3>

      <form
        onSubmit={handleFiltrar}
        className="flex flex-col gap-4 md:flex-row md:items-end md:justify-center mb-6 bg-white rounded-lg p-4 max-w-2xl mx-auto"
      >
        <div className="flex flex-col w-full md:w-auto">
        
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className="border px-3 py-2 rounded text-gray-800 bg-gray-50 w-full"
            disabled={loadingFilterByStatus}
          >
            <option value="">-- Seleccione --</option>
            {Object.values(StatusRecarga).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 mt-2 md:mt-0 md:flex-row w-full md:w-auto justify-center">
          <button
            type="submit"
            className="btn w-full md:w-auto"
            disabled={loadingFilterByStatus || !estado}
          >
            {loadingFilterByStatus ? "Filtrando..." : "Filtrar"}
          </button>

          <button
            type="button"
            className="btn-cancelar w-full md:w-auto"
            onClick={handleCancelarFiltro}
            disabled={loadingFilterByStatus || !mostrarDatos}
          >
            Cancelar
          </button>
        </div>
      </form>

      {mostrarDatos && (
        <>
          {totalRechargeRequests > 0 && (
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-gray-200">
                Total  {totalRechargeRequests} recargas
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {loadingFilterByStatus ? (
              <div className="flex justify-center items-center min-h-[200px] col-span-full">
                <CreatingPostAnimated
                  message="Cargando recargas..."
                  textColor="text-white"
                />
              </div>
            ) : rechargeRequests.length > 0 ? (
              rechargeRequests.map((req) => (
                <RechargeCard 
                  key={req.id} 
                  recharge={transformRechargeData(req)} 
                />
              ))
            ) : (
              <div className="text-center py-8 col-span-full text-gray-100">
                <p>No se encontraron recargas con este estado</p>
              </div>
            )}
          </div>

          {totalRechargePages > 1 && (
            <div className="flex flex-col items-center mt-6">
              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => handlePageChange(1)}
                  disabled={currentRechargePage === 1 || loadingFilterByStatus}
                  className={`px-4 py-2 rounded-md ${
                    currentRechargePage === 1
                      ? "btn-cancelar cursor-not-allowed"
                      : "bg-gray-800 hover:bg-gray-700"
                  }`}
                >
                  &laquo;
                </button>
                <button
                  onClick={() => handlePageChange(currentRechargePage - 1)}
                  disabled={currentRechargePage === 1 || loadingFilterByStatus}
                  className={`px-4 py-2 rounded-md ${
                    currentRechargePage === 1
                      ? "btn-cancelar cursor-not-allowed"
                      : "bg-gray-800 hover:bg-gray-700"
                  }`}
                >
                  &lsaquo;
                </button>
                
                <span className="btn">
                  Página {currentRechargePage} de {totalRechargePages}
                </span>
                
                <button
                  onClick={() => handlePageChange(currentRechargePage + 1)}
                  disabled={currentRechargePage === totalRechargePages || loadingFilterByStatus}
                  className={`px-4 py-2 rounded-md ${
                    currentRechargePage === totalRechargePages
                      ? "btn-cancelar cursor-not-allowed"
                      : "bg-gray-800 hover:bg-gray-700"
                  }`}
                >
                  &rsaquo;
                </button>
                <button
                  onClick={() => handlePageChange(totalRechargePages)}
                  disabled={currentRechargePage === totalRechargePages || loadingFilterByStatus}
                  className={`px-4 py-2 rounded-md ${
                    currentRechargePage === totalRechargePages
                      ? "btn-cancelar cursor-not-allowed"
                      : "bg-gray-800 hover:bg-gray-700"
                  }`}
                >
                  &raquo;
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}