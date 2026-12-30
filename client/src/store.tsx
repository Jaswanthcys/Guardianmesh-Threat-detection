import { useState } from "react";
import { createPortal } from "react-dom";
export function useStored<T>(key: string, init: T) {
  const [v, set] = useState<T>(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; } });
  return [v, (n: T) => { set(n); try { localStorage.setItem(key, JSON.stringify(n)); } catch {} }] as const;
}
export const Mist = ({ color }: { color: string }) => createPortal(<div aria-hidden className="mist" style={{ ["--mist" as string]: color }} />, document.body);
