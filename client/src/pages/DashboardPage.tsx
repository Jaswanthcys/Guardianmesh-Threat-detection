import { loadScans } from "@/history";
/*
 * DashboardPage — SOC-style security dashboard
 * Cards: Threats Today, Blocked/Allowed Requests, Connected MCP Servers, Risk Level, Running Agents
 * Charts: Threat Timeline, Threat Distribution
 * Live Activity Feed, Trust Score, System Health, Recent Activity
 * Style: Teal = safe/active, Amber = warning, Crimson = critical/danger. No decorative blue/purple.
 */
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Ban,
  Server,
  Activity,
  Bot,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Zap,
  Shield,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

/* ── Mock data ── */

const threatDistributionData = [
  { name: "Prompt Injection", value: 0, color: "#EF4444" },
  { name: "Malicious Tool", value: 0, color: "#F59E0B" },
  { name: "Policy Violation", value: 0, color: "#00D4AA" },
  { name: "Suspicious Access", value: 0, color: "#F59E0B" },
  { name: "Data Exfiltration", value: 0, color: "#EF4444" },
];


const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3 },
};

const stagger = {
  initial: {},
  animate: { transition: { staggerChildren: 0.06 } },
};

function StatCard({ icon: Icon, label, value, sub, trend, color }: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub: string;
  trend?: "up" | "down" | "neutral";
  color: string;
}) {
  return (
    <motion.div {...fadeUp}>
      <Card className="bg-card/60 border-border/50 hover:border-teal/20 transition-all duration-300">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
              <Icon size={16} className="text-white" />
            </div>
            {trend && (
              <div className={`flex items-center gap-1 text-[11px] font-medium ${
                trend === "up" ? "text-crimson" : trend === "down" ? "text-teal" : "text-muted-foreground"
              }`}>
                {trend === "up" ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                {trend === "up" ? "+12%" : trend === "down" ? "-8%" : "0%"}
              </div>
            )}
          </div>
          <p className="text-xl font-display font-bold text-foreground mb-0.5">{value}</p>
          <p className="text-[11px] text-muted-foreground">{sub}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function TrustScoreGauge({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="oklch(0.22 0.01 260)" strokeWidth="8" />
          <circle
            cx="50" cy="50" r="40" fill="none"
            stroke={score > 80 ? "#00D4AA" : score > 50 ? "#F59E0B" : "#EF4444"}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-display font-bold text-foreground">{score}</span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Trust Score</span>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const liveFeed = [...loadScans().slice(0, 5).map((l) => ({ id: l.id, time: l.time.slice(11), type: l.decision, server: l.mcpServer, agent: l.agent, threat: l.threatType, risk: l.riskLevel }))];
  const scans = loadScans();
  const risky = scans.filter((s) => s.decision !== "allowed");
  const [days, setDays] = useState(1);
  const key = (d: Date) => d.toLocaleDateString("en-CA");
  const hour = days === 1;
  const timeline = Array.from({ length: hour ? 24 : days }, (_, i) => {
    const d = new Date(Date.now() - ((hour ? 24 : days) - 1 - i) * (hour ? 36e5 : 864e5));
    const prefix = d.toLocaleString("sv-SE").slice(0, hour ? 13 : 10), mine = risky.filter((s) => s.time.startsWith(prefix));
    return { time: hour ? `${d.getHours()}:00` : `${d.getDate()}/${d.getMonth() + 1}`, threats: mine.length, blocked: mine.filter((s) => s.decision === "blocked").length };
  });
  const extra = (n: string) => risky.filter((s) => s.threatType?.includes(n.split(" ").pop()!)).length;
  const raw = threatDistributionData.map((d) => ({ ...d, value: d.value + extra(d.name) }));
  const total = raw.reduce((a, d) => a + d.value, 0);
  const distribution = raw.map((d) => ({ ...d, value: Math.round((d.value / (total || 1)) * 100) }));
    const [liveTime, setLiveTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const interval = setInterval(() => setLiveTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Security Operations Center</h1>
          <p className="text-sm text-muted-foreground mt-1">Real-time monitoring of all MCP interactions</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-teal animate-pulse" />
          <span className="font-mono">LIVE — {liveTime}</span>
        </div>
      </div>

      {/* Stat cards — teal/amber/crimson only */}
      <motion.div {...stagger} className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-5">
        <StatCard icon={ShieldAlert} label="Threats" value={risky.length} sub="All time" trend="up" color="bg-crimson" />
        <StatCard icon={Ban} label="Blocked" value={scans.filter((s) => s.decision === "blocked").length} sub="All time" trend="up" color="bg-crimson/70" />
        <StatCard icon={ShieldCheck} label="Allowed" value={scans.length - risky.length} sub="Safe requests" trend="down" color="bg-teal" />
        <StatCard icon={Server} label="MCP Servers" value={new Set(scans.map((s) => s.mcpServer)).size} sub="Connected" color="bg-teal/60" />
        <StatCard icon={Activity} label="Risk Level" value={scans[0]?.riskLevel ?? "none"} sub="Latest scan" color="bg-amber" />
        <StatCard icon={Bot} label="AI Agents" value={new Set(scans.map((s) => s.agent)).size} sub="Running" color="bg-teal/60" />
      </motion.div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-5 mb-5">
        {/* Threat Timeline */}
        <motion.div {...fadeUp} className="lg:col-span-2">
          <Card className="bg-card/60 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Activity size={16} className="text-teal" />
                Threat Timeline (your scans)
                <span className="ml-auto flex gap-1">{([[1, "24h"], [21, "3 weeks"], [30, "1 month"]] as const).map(([n, t]) => (
                  <button key={n} onClick={() => setDays(n)} className={`rounded-md px-2 py-1 text-xs ${days === n ? "bg-teal/20 text-teal" : "text-muted-foreground"}`}>{t}</button>))}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={timeline}>
                  <defs>
                    <linearGradient id="threatGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#EF4444" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="blockedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00D4AA" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#00D4AA" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
                  <XAxis dataKey="time" tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(0.17 0.01 260)",
                      border: "1px solid oklch(1 0 0 / 10%)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Area type="monotone" dataKey="threats" stroke="#EF4444" fill="url(#threatGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="blocked" stroke="#00D4AA" fill="url(#blockedGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
              <div className="flex items-center gap-6 mt-3 text-xs">
                <div className="flex items-center gap-2"><div className="w-3 h-0.5 bg-crimson rounded" /> Threats Detected</div>
                <div className="flex items-center gap-2"><div className="w-3 h-0.5 bg-teal rounded" /> Blocked</div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Threat Distribution + Trust Score */}
        <motion.div {...fadeUp} className="space-y-5">
          <Card className="bg-card/60 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-foreground">Threat Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={distribution} innerRadius={40} outerRadius={65} dataKey="value" strokeWidth={0}>
                    {distribution.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip itemStyle={{ color: "#E2E8F0" }} formatter={(v, n) => [`${v}%`, n]}
                    contentStyle={{
                      background: "oklch(0.17 0.01 260)",
                      border: "1px solid oklch(1 0 0 / 10%)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {distribution.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                      <span className="text-muted-foreground">{d.name}</span>
                    </div>
                    <span className="font-mono text-foreground">{d.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/60 border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-5">
                <TrustScoreGauge score={scans.length ? Math.round(100 - (risky.length / scans.length) * 100) : 100} />
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">System Trust</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">Overall MCP network trust based on agent behavior and policy compliance.</p>
                  <Badge variant="outline" className="mt-2 text-[10px] border-teal/30 text-teal">Healthy</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Live Feed + System Health */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Live Activity Feed */}
        <motion.div {...fadeUp} className="lg:col-span-2">
          <Card className="bg-card/60 border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Zap size={16} className="text-teal" />
                  Live Activity Feed
                </CardTitle>
                <Badge variant="outline" className="text-xs border-teal/30 text-teal">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal animate-pulse mr-1.5 inline-block" />
                  Streaming
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5 max-h-[340px] overflow-y-auto">
                {liveFeed.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-accent/30 transition-colors"
                  >
                    <span className="text-[11px] font-mono text-muted-foreground w-[72px] shrink-0">{event.time}</span>
                    {event.type === "blocked" ? (
                      <XCircle size={14} className="text-crimson shrink-0" />
                    ) : event.type === "warning" ? (
                      <AlertTriangle size={14} className="text-amber shrink-0" />
                    ) : (
                      <CheckCircle2 size={14} className="text-teal shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-foreground truncate">
                        <span className="font-medium">{event.agent}</span>
                        <span className="text-muted-foreground"> → {event.server}</span>
                      </p>
                      {event.threat && (
                        <p className="text-[10px] text-muted-foreground truncate">{event.threat}</p>
                      )}
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-[10px] shrink-0 ${
                        event.risk === "critical" ? "border-crimson/30 text-crimson" :
                        event.risk === "high" ? "border-amber/30 text-amber" :
                        event.risk === "medium" ? "border-yellow-500/30 text-yellow-500" :
                        "border-teal/30 text-teal"
                      }`}
                    >
                      {event.risk}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* System Health */}
        <motion.div {...fadeUp}>
          <Card className="bg-card/60 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Activity size={16} className="text-teal" />
                System Health
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "MCP Shield", status: "Active", ok: true },
                { label: "Threat Detection", status: "Operational", ok: true },
                { label: "Policy Engine", status: "Operational", ok: true },
                { label: "Risk Scoring", status: "Active", ok: true },
                { label: "Audit Logging", status: "Recording", ok: true },
                { label: "API Gateway", status: "Online", ok: true },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${item.ok ? "bg-teal" : "bg-crimson"}`} />
                    <span className="text-xs text-foreground">{item.label}</span>
                  </div>
                  <span className="text-[11px] font-mono text-muted-foreground">{item.status}</span>
                </div>
              ))}
              
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
