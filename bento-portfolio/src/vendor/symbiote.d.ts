export function symbiote(
  target: string | HTMLElement,
  options?: { duration?: number; storageKey?: string | null; darkClass?: string | null },
): { toggle: () => void; destroy: () => void };
