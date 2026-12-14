import { useCallback, useEffect, useState } from 'react';

// Runs an API call when the component mounts (and whenever `deps` change) and
// tracks loading / error state. Stale responses are ignored, so quickly changing
// filters can never show results from an older request.
//
//   const { data, loading, error, reload, setData } = useApi(() => getItems(), []);
export default function useApi(fetcher, deps) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);

    fetcher()
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch((err) => {
        if (!ignore) {
          setData(null);
          setError(err);
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return { data, loading, error, reload, setData };
}
