import express from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { analyzeThreat } from "../client/src/threatEngine";

type User = { email: string; salt: string; hash: string; key?: string };
type Scan = { id: number; owner: string; time: string; decision: string; threatType: string | null; riskLevel: string; mcpServer: string; agent: string; details: string };
const dir = process.env.DATA_DIR || path.resolve("data"), file = path.join(dir, "db.json");
fs.mkdirSync(dir, { recursive: true });
const db: { users: User[]; scans: Scan[]; sessions: Record<string, { email: string; exp: number }> } =
  fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { users: [], scans: [], sessions: {} };
const save = () => { fs.writeFileSync(file + ".tmp", JSON.stringify(db), { mode: 0o600 }); fs.renameSync(file + ".tmp", file); };
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
const scrypt = (p: string, salt: string) => crypto.scryptSync(p, salt, 64).toString("hex");
const cookie = (req: express.Request) => /(?:^|; )gm=(\w+)/.exec(req.headers.cookie || "")?.[1];
const whoami = (req: express.Request) => { const s = db.sessions[sha(cookie(req) || "")]; return s && s.exp > Date.now() ? s.email : null; };

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "100kb" }));
const hits = new Map<string, number>();
setInterval(() => hits.clear(), 60_000).unref();
app.use("/api", (req, res, next) => {
  const k = `${req.ip}${req.path.startsWith("/auth") ? "a" : ""}`, n = (hits.get(k) || 0) + 1;
  hits.set(k, n);
  if (n > (k.endsWith("a") ? 20 : 300)) return res.status(429).json({ error: "Too many requests, wait a minute" });
  next();
});
const start = (res: express.Response, email: string) => {
  const token = crypto.randomBytes(32).toString("hex");
  db.sessions[sha(token)] = { email, exp: Date.now() + 7 * 864e5 }; save();
  res.cookie("gm", token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 7 * 864e5 }).json({ email });
};
app.post("/api/auth/:mode", (req, res) => {
  if (req.params.mode === "logout") { delete db.sessions[sha(cookie(req) || "")]; save(); return res.clearCookie("gm").json({}); }
  const email = String(req.body?.email || "").trim().toLowerCase(), pw = String(req.body?.password || "");
  if (!/^\S+@\S+$/.test(email) || pw.length < 8 || pw.length > 200) return res.status(400).json({ error: "Enter an email and at least 8 characters" });
  const user = db.users.find((u) => u.email === email);
  if (req.params.mode === "register") {
    if (process.env.ALLOW_SIGNUP === "false") return res.status(403).json({ error: "Sign-up is closed" });
    if (user) return res.status(409).json({ error: "Account already exists. Sign in." });
    const salt = crypto.randomBytes(16).toString("hex");
    db.users.push({ email, salt, hash: scrypt(pw, salt) });
    return start(res, email);
  }
  if (!user || !crypto.timingSafeEqual(Buffer.from(user.hash, "hex"), Buffer.from(scrypt(pw, user.salt), "hex"))) return res.status(401).json({ error: "Wrong email or password" });
  start(res, email);
});
app.get("/api/scans", (req, res) => {
  const email = whoami(req);
  if (!email) return res.status(401).json({ error: "Sign in" });
  res.json({ email, scans: db.scans.filter((s) => s.owner === email).reverse() });
});
app.post("/api/key", (req, res) => {
  const user = db.users.find((u) => u.email === whoami(req));
  if (!user) return res.status(401).json({ error: "Sign in" });
  const key = "gm_" + crypto.randomBytes(24).toString("hex");
  user.key = sha(key); save(); res.json({ key });
});
app.post("/api/scan", (req, res) => {
  const bearer = req.headers.authorization?.replace("Bearer ", "");
  const owner = bearer ? db.users.find((u) => u.key === sha(bearer))?.email : whoami(req);
  if (!owner) return res.status(401).json({ error: "Sign in or send a valid API key" });
  const text = String(req.body?.text || "");
  if (!text.trim()) return res.status(400).json({ error: "text is required" });
  const r = analyzeThreat(text), score = r.riskScore;
  const scan: Scan = { id: Date.now() + Math.random(), owner, time: new Date().toISOString(),
    decision: score > 70 ? "blocked" : score > 20 ? "warning" : "allowed", threatType: r.detectedThreats[0] ?? null,
    riskLevel: score > 85 ? "critical" : score > 70 ? "high" : score > 20 ? "medium" : "low",
    mcpServer: String(req.body?.server || "API").slice(0, 60), agent: String(req.body?.agent || (bearer ? "API client" : "You")).slice(0, 60), details: text.slice(0, 80) };
  db.scans.push(scan);
  if (db.scans.length > 20000) db.scans.shift();
  save(); res.json({ ...r, decision: scan.decision });
});
const pub = path.resolve("dist/public");
app.use(express.static(pub));
app.get("*", (_req, res) => res.sendFile(path.join(pub, "index.html")));
app.listen(Number(process.env.PORT) || 3000, () => console.log("GuardianMesh running"));
