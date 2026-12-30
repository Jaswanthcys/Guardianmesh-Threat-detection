import { useEffect } from "react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, go] = useLocation();
  useEffect(() => {
    const onMsg = (e: MessageEvent) => { if (e.origin === window.location.origin && e.data?.type === "lost-at-sea:home") go("/"); };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [go]);
  return (
    <div className="fixed inset-0 z-50 bg-background">
      <iframe src="/lost-at-sea/index.html" title="404: page not found" className="h-full w-full border-0" />
      <button onClick={() => go("/")} className="absolute left-4 top-4 text-sm text-foreground underline">Back to GuardianMesh home</button>
    </div>
  );
}
