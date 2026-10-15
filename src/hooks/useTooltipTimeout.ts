import { useEffect, useState } from 'react';

/**
 * Returns true once the tooltip has been displayed for `timeout` ms.
 * The countdown restarts whenever `resetKey` changes (e.g. a new card or edited tooltip settings)
 * and runs only while `active`.
 * A missing or non-positive timeout means the tooltip never expires.
 */
export const useTooltipTimeout = (timeout: number | undefined, resetKey: unknown, active: boolean): boolean => {
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    setExpired(false);
  }, [resetKey]);

  useEffect(() => {
    if (!active || !timeout || timeout <= 0 || expired) return;
    const id = window.setTimeout(() => setExpired(true), timeout);
    return () => window.clearTimeout(id);
  }, [active, timeout, resetKey, expired]);

  return expired;
};
