import { useEffect } from "react";
import Spinner from "../../../../utils/Spinner";
import { useNegocio } from "../../../../context/useNegocio";

export const NegociosPendientes24h = () => {
  const {
    getNegociosStatsAdmin,
    loadingGetNegociosStatsAdmin,
    errorGetNegociosStatsAdmin,
    clearErrorGetNegociosStatsAdmin,
    stats,
  } = useNegocio();

  useEffect(() => {
    getNegociosStatsAdmin();
    return () => clearErrorGetNegociosStatsAdmin?.();
  }, []);

  if (loadingGetNegociosStatsAdmin) return <Spinner />;

  if (errorGetNegociosStatsAdmin) {
    return (
      <p className="text-red-500 text-sm">
        Error: {errorGetNegociosStatsAdmin}
      </p>
    );
  }

  return (
    <>
      <p className="text-4xl font-extrabold text-yellow-400 btn bg-slate-900">
        {stats?.pendientesUltimas24h ?? 0}
      </p>
      <p className="text-sm btn bg-slate-600 mt-1">
        Negocios pendientes últimas 24h
      </p>
    </>
  );
};
