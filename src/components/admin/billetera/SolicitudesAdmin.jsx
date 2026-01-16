import { useEffect, useState } from "react";
import { CreatingPostAnimated } from "../../../utils";
import { useRechargeAdmin } from "../../../context";
import { RecargaCardAdmin } from "./RecargaCardAdmin";
import Swal from "sweetalert2";
import { FaSpinner } from "react-icons/fa";

export const SolicitudesAdmin = () => {
  const { getAllRechargeRequests, rechargeRequests, rechargeLoading } =
    useRechargeAdmin();

  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setIsRefreshing(true);
      await getAllRechargeRequests();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Error al cargar las solicitudes",
        confirmButtonColor: "#3085d6",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  if (rechargeLoading && !rechargeRequests.length) {
    return (
      <CreatingPostAnimated
        message="Cargando solicitudes..."
        textColor="text-white"
      />
    );
  }

  if (!rechargeRequests.length) {
    return (
      <div className="text-center">
        <p className="text-gray-300 mb-4">
          No hay solicitudes de recarga pendientes.
        </p>
        <button
          onClick={loadRequests}
          className="btn bg-green-600 hover:bg-green-500"
          disabled={isRefreshing}
        >
          {isRefreshing ? (
            <>
              <FaSpinner className="animate-spin inline-block mr-2" />
              Recargando...
            </>
          ) : (
            "Recargar"
          )}
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Solicitudes de Recarga</h2>

        <button
          onClick={loadRequests}
          className="btn bg-green-600 hover:bg-green-500 text-white"
          disabled={isRefreshing}
        >
          {isRefreshing ? (
            <>
              <FaSpinner className="animate-spin inline-block mr-2" />
              Actualizando...
            </>
          ) : (
            "Actualizar"
          )}
        </button>
      </div>
     
      <div className="grid grid-cols-1 gap-2 md:grid-cols-3 md:gap-4">
        {rechargeRequests.map((recarga) => (
          <RecargaCardAdmin key={recarga.id} recarga={recarga} />
        ))}
      </div>
    </>
  );
};

export default SolicitudesAdmin;
