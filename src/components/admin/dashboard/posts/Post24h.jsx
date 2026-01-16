import { useEffect } from "react";
import { usePost } from "../../../../context";
import Spinner from "../../../../utils/Spinner";

export const Post24h = () => {
  const {
    getActivePaidPostsCountLast24h,
    loadingActivePaidPostsCountLast24h,
    errorActivePaidPostsCountLast24h,
    clearErrorActivePaidPostsCountLast24h,
    activePaidPostsCountLast24h,
  } = usePost();

  useEffect(() => {
    getActivePaidPostsCountLast24h();
    return () => clearErrorActivePaidPostsCountLast24h?.();
  }, []);

  if (loadingActivePaidPostsCountLast24h) return <Spinner />;

  if (errorActivePaidPostsCountLast24h) {
    return (
      <p className="text-red-500 text-sm">
        Error: {errorActivePaidPostsCountLast24h}
      </p>
    );
  }

  return (
    <>
      <p className="text-4xl font-extrabold btn bg-slate-900  text-yellow-400">
        {activePaidPostsCountLast24h ?? 0}
      </p>
      <p className="text-sm btn bg-slate-600 mt-1">Posts pagados activos (24h)</p>
    </>
  );
};
