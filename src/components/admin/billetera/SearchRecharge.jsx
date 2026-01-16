import { useEffect, useState } from "react";
import { FaSearch, FaSpinner, FaTimes } from "react-icons/fa";
import Swal from "sweetalert2";
import { useRechargeAdmin } from "../../../context";
import { RechargeCard } from "./RechargeCard"; // Ajusta la ruta según tu estructura

export const SearchRecharge = () => {
  const [term, setTerm] = useState("");
  const {
    searchRechargeRequests,
    rechargeRequests,
    loadingSearchRecharge,
    errorSearchRecharge,
    clearSearchErrorsAndResults,
  } = useRechargeAdmin();

  useEffect(() => {
    if (errorSearchRecharge) {
      Swal.fire({
        icon: "error",
        title: "Error al buscar",
        text: errorSearchRecharge,
        confirmButtonColor: "#d33",
      });
    }
  }, [errorSearchRecharge]);

  const handleSearch = () => {
    if (!term.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Campo vacío",
        text: "Por favor ingresa un término para buscar.",
        confirmButtonColor: "#3085d6",
      });
      return;
    }
    searchRechargeRequests(term.trim());
  };

  const handleCancel = () => {
    setTerm("");
    clearSearchErrorsAndResults();
    Swal.fire({
      icon: "info",
      title: "Búsqueda cancelada",
      text: "Se limpió el campo y los resultados.",
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const handleViewReceipt = (id, imageUrl) => {
    Swal.fire({
      imageUrl,
      imageAlt: "Comprobante de pago",
      showConfirmButton: false,
      showCloseButton: true,
      width: "80%",
      backdrop: `
        rgba(0,0,0,0.8)
        url("/images/nyan-cat.gif")
        left top
        no-repeat
      `,
    });
  };

  return (
    <div className="mx-auto  md:p-4">
      <h2 className="text-xl font-semibold mb-4 text-white">
        Buscar recargas 
      </h2>

      <div className="flex max-w-2xl gap-2 mb-4 mx-auto text-gray-900">
        <input
          type="text"
          value={term}
          placeholder="Buscar por término"
          className="input "
          onChange={(e) => setTerm(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          aria-label="Campo de búsqueda"
        />
        <button
          onClick={handleSearch}
          disabled={loadingSearchRecharge}
          className="btn"
        >
          {loadingSearchRecharge ? "Buscando..." : "Buscar"}
        </button>

        <button
          onClick={handleCancel}
          disabled={!term && !rechargeRequests.length}
          className="btn-cancelar "
        >
          Cancelar
        </button>
      </div>

      {loadingSearchRecharge && (
        <div className="text-gray-500 text-center mb-2 animate-pulse">
          Buscando recargas...
        </div>
      )}

      {!loadingSearchRecharge && rechargeRequests.length === 0 && term && (
        <p className="text-gray-500 text-center">No se encontraron recargas</p>
      )}

      {errorSearchRecharge && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {errorSearchRecharge}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 mt-6">
        {!loadingSearchRecharge &&
          term &&
          rechargeRequests.length > 0 &&
          rechargeRequests.map((recharge) => (
            <RechargeCard
              key={recharge.id}
              recharge={recharge}
              onViewReceipt={handleViewReceipt}
            />
          ))}
      </div>
    </div>
  );
};
