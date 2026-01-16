import { useEffect } from "react";
import { usePost } from "../../../../context";
import Spinner from "../../../../utils/Spinner";

export const PostGratisActive = () => {
  const {
    getFreePublishedPostsCount,
    loadingFreePublishedPostsCount,
    errorFreePublishedPostsCount,
    clearErrorFreePublishedPostsCount,
    freePublishedPostsCount,
  } = usePost();

  useEffect(() => {
    getFreePublishedPostsCount();
    return () => clearErrorFreePublishedPostsCount?.();
  }, []);

  if (loadingFreePublishedPostsCount) return <Spinner />;

  if (errorFreePublishedPostsCount) {
    return (
      <p className="text-red-500 text-sm">
        Error: {errorFreePublishedPostsCount}
      </p>
    );
  }

  return (
    <>
      <p className="text-4xl font-extrabold btn bg-slate-900  text-yellow-400">
        {freePublishedPostsCount ?? 0}
      </p>
      <p className="text-sm btn bg-slate-600 mt-1">Posts gratuitos activos</p>
    </>
  );
};
