import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

/**
 * Loads a resource via `fetcher`, tracking `isLoading` and surfacing failures as
 * a toast. Re-runs whenever `fetcher`'s identity changes, so callers control the
 * fetch key by memoizing `fetcher` over its dependencies (e.g. `year`).
 */
export function useAsyncResource<T>(
  fetcher: () => Promise<T>,
  initial: T,
  errorMessage: string
) {
  const [data, setData] = useState<T>(initial);
  const [isLoading, setIsLoading] = useState(false);
  const requestIdRef = useRef(0);

  const refetch = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    try {
      const result = await fetcher();
      if (requestId === requestIdRef.current) {
        setData(result);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.error(`${errorMessage}:`, error);
        toast.error(errorMessage);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [fetcher, errorMessage]);

  useEffect(() => {
    const load = async () => {
      await refetch();
    };
    load();
    return () => {
      requestIdRef.current += 1;
    };
  }, [refetch]);

  return { data, setData, isLoading, refetch };
}
