import { useEffect } from "react";
// Ajusta la ruta según tu estructura: si re-exportas en index, podría ser "../../../../context"
import { usePost } from "../../../../context";
import Spinner from "../../../../utils/Spinner";

export const PostActive = () => {
  const {
    getActivePaidPostsCount,
    loadingActivePaidPostsCount,
    errorActivePaidPostsCount,
    clearErrorActivePaidPostsCount,
    activePaidPostsCount,
  } = usePost();

  useEffect(() => {
    getActivePaidPostsCount();
    return () => clearErrorActivePaidPostsCount?.();
  }, []);

  if (loadingActivePaidPostsCount) return <Spinner />;

  if (errorActivePaidPostsCount) {
    return (
      <p className="text-red-500 text-sm">
        Error: {errorActivePaidPostsCount}
      </p>
    );
  }

  return (
    <>
      <p className="text-4xl font-extrabold text-yellow-400 btn bg-slate-900">
        {activePaidPostsCount ?? 0}
      </p>
      <p className="text-sm btn bg-slate-600 mt-1">Posts pagados activos</p>
    </>
  );
};
