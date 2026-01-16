import { useEffect } from "react";
import RecargaCard from "./RecargaCard";
import { CreatingPostAnimated } from "../../../utils";
import { useAuth } from "../../../context";
import useWalletStore from "../../../context/Wallet";

function RecargaList() {
  const { user } = useAuth();
  const {
    rechargeRequests,
    fetchRechargeRequests,
    resetRechargePage,
    loadingRecharge,
    errorRechargeRequests,
    currentPageRecharge,
    totalPagesRecharge,
  } = useWalletStore();

  useEffect(() => {
    if (user?.id) {
      fetchRechargeRequests(user.id, currentPageRecharge);
    }
  }, [user?.id, currentPageRecharge]);

  const handlePrevious = () => {
    if (currentPageRecharge > 1) {
      fetchRechargeRequests(user.id, currentPageRecharge - 1);
    }
  };

  const handleNext = () => {
    if (currentPageRecharge < totalPagesRecharge) {
      fetchRechargeRequests(user.id, currentPageRecharge + 1);
    }
  };
  useEffect(() => {
    if (user?.id) {
      resetRechargePage(); // <--- Reinicia paginación a página 1
      fetchRechargeRequests(user.id, 1); // <--- Carga página 1
    }
  }, [user?.id]);

  if (loadingRecharge) {
    return <CreatingPostAnimated message="Cargando recargas..." />;
  }

  if (errorRechargeRequests) {
    return <p className="text-center text-red-500">{errorRechargeRequests}</p>;
  }

  if (!rechargeRequests.length) {
    return (
      <p className="text-center text-gray-500">
        Aún no tienes recargas registradas. Actualiza la página si esperabas ver
        alguna.
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 py-4  gap-5">
        {rechargeRequests.map((recarga) => (
          <RecargaCard key={recarga.id} recarga={recarga} />
        ))}
      </div>

      <div className="flex justify-center items-center gap-4 mt-6 mb-6">
        <button
          onClick={handlePrevious}
          disabled={currentPageRecharge === 1}
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded disabled:opacity-50"
        >
          ⬅ Anterior
        </button>
        <span className="text-sm text-gray-700">
          Página {currentPageRecharge} de {totalPagesRecharge}
        </span>
        <button
          onClick={handleNext}
          disabled={currentPageRecharge === totalPagesRecharge}
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded disabled:opacity-50"
        >
          Siguiente ➡
        </button>
      </div>
    </>
  );
}

export default RecargaList;
