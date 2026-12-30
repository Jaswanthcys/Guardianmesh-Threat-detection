export type ScanLog = { id: number; time: string; decision: string; threatType: string | null; riskLevel: string; mcpServer: string; agent: string; details: string };
let cache: ScanLog[] = [];
export let user = "";
const local = (iso: string) => new Date(iso).toLocaleString("sv-SE");
export const loadScans = () => cache;
export async function sync() {
  const r = await fetch("/api/scans");
  if (!r.ok) { user = ""; cache = []; return false; }
  const d = await r.json(); user = d.email; cache = d.scans.map((s: ScanLog) => ({ ...s, time: local(s.time) })); return true;
}
export async function saveScan(server: string, text: string) {
  const r = await fetch("/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ server, text }) }).catch(() => null);
  if (r?.ok) await sync();
  return !!r?.ok;
}
