// (Opcional) Usuarios activos (total)
import { useEffect } from "react";
import Spinner from "../../../../utils/Spinner";
import { useUser } from "../../../../context/User";

export const UsersActive = () => {
  const {
    adminGetActiveUsersTotal,
    loadingAdminUserMetrics,
    errorAdminUserMetrics,
    clearErrorAdminUserMetrics,
    activeUsersTotal,
  } = useUser();

  useEffect(() => {
    adminGetActiveUsersTotal();
    return () => clearErrorAdminUserMetrics?.();
  }, []);

  if (loadingAdminUserMetrics) return <Spinner />;

  if (errorAdminUserMetrics) {
    return <p className="text-red-500 text-sm">Error: {errorAdminUserMetrics}</p>;
  }

  return (
    <>
      <p className="text-4xl font-extrabold btn bg-slate-900 text-yellow-400">
        {activeUsersTotal ?? 0}
      </p>
      <p className="text-sm btn bg-slate-600 mt-1">Usuarios activos</p>
    </>
  );
};
