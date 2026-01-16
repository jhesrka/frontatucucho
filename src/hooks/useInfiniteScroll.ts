// hooks/useInfiniteScroll.ts
import { useEffect, useRef, useCallback } from "react";

type InfiniteScrollProps = {
  callback: () => void;
  hasMore: boolean;
  loading: boolean;
  offset?: number;
};

const useInfiniteScroll = ({
  callback,
  hasMore,
  loading,
  offset = 100,
}: InfiniteScrollProps) => {
  const observer = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const observe = useCallback(
    (node: HTMLDivElement | null) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore) {
            callback();
          }
        },
        {
          rootMargin: `0px 0px ${offset}px 0px`,
        }
      );

      if (node) observer.current.observe(node);
      sentinelRef.current = node;
    },
    [callback, hasMore, loading, offset]
  );

  useEffect(() => {
    const current = sentinelRef.current;
    return () => {
      if (observer.current && current) {
        observer.current.unobserve(current);
      }
    };
  }, []);

  return { observe, sentinelRef };
};

export default useInfiniteScroll;
