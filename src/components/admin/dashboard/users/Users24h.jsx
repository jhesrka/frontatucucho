// Usuarios registrados (últimas 24h)
import { useEffect } from "react";

import Spinner from "../../../../utils/Spinner";
import { useUser } from "../../../../context/User";

export const Users24h = () => {
  const {
    adminGetRegisteredUsersLast24h,
    loadingAdminUserMetrics,
    errorAdminUserMetrics,
    clearErrorAdminUserMetrics,
    registeredUsersLast24h, // { total, windowHours }
  } = useUser();

  useEffect(() => {
    adminGetRegisteredUsersLast24h();
    return () => clearErrorAdminUserMetrics?.();
  }, []);

  if (loadingAdminUserMetrics) return <Spinner />;

  if (errorAdminUserMetrics) {
    return (
      <p className="text-red-500 text-sm">Error: {errorAdminUserMetrics}</p>
    );
  }

  const total = registeredUsersLast24h?.total ?? 0;
  const windowHours = registeredUsersLast24h?.windowHours ?? 24;

  return (
    <>
      <p className="text-4xl font-extrabold btn bg-slate-900 text-yellow-400">
        {total}
      </p>
      <p className="text-sm btn bg-slate-600 mt-1">
        Usuarios registrados ({windowHours}h)
      </p>
    </>
  );
};
