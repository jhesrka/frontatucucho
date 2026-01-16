import { useEffect } from "react";
// Ajusta la ruta según tu estructura (si re-exportas en index):
import { useStorie } from "../../../../context";
import Spinner from "../../../../utils/Spinner";

export const StoriesActive = () => {
  const {
    adminGetPaidStoriesTotal,
    loadingAdminMetrics,
    errorAdminMetrics,
    clearErrorAdminMetrics,
    metricsPaidStoriesTotal,
  } = useStorie();

  useEffect(() => {
    adminGetPaidStoriesTotal();
    return () => clearErrorAdminMetrics?.();
  }, []);

  if (loadingAdminMetrics) return <Spinner />;

  if (errorAdminMetrics) {
    return <p className="text-red-500 text-sm">Error: {errorAdminMetrics}</p>;
  }

  return (
    <>
      <p className="text-4xl font-extrabold text-yellow-400 btn bg-slate-900">
        {metricsPaidStoriesTotal ?? 0}
      </p>
      <p className="text-sm btn bg-slate-600 mt-1">
        Historias pagadas publicadas
      </p>
    </>
  );
};
