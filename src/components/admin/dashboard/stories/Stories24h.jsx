import { useEffect } from "react";
// Ajusta la ruta según tu estructura de exports del contexto
import { useStorie } from "../../../../context";
import Spinner from "../../../../utils/Spinner";

export const Stories24h = () => {
  const {
    adminGetPaidStoriesLast24h,
    loadingAdminMetrics,
    errorAdminMetrics,
    clearErrorAdminMetrics,
    metricsPaidStoriesLast24h, // { total, windowHours }
  } = useStorie();

  useEffect(() => {
    adminGetPaidStoriesLast24h();
    return () => clearErrorAdminMetrics?.();
  }, []);

  if (loadingAdminMetrics) return <Spinner />;

  if (errorAdminMetrics) {
    return (
      <p className="text-red-500 text-sm">Error: {errorAdminMetrics}</p>
    );
  }

  const total = metricsPaidStoriesLast24h?.total ?? 0;

  return (
    <>
      <p className="text-4xl font-extrabold btn bg-slate-900 text-yellow-400">
        {total}
      </p>
      <p className="text-sm btn bg-slate-600 mt-1">Historias pagadas (24h)</p>
    </>
  );
};


