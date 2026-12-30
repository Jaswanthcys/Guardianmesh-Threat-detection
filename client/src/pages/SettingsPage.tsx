import { useStored } from "@/store";
/*
 * SettingsPage — App settings with tabs
 * Tabs: MCP Servers, API Keys, Notifications, Profile, Security Policies
 */
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Server,
  Key,
  Bell,
  User,
  Shield,
  Plus,
  Trash2,
  Edit3,
  ToggleLeft,
  ToggleRight,
  Code2,
  Mail,
  Database,
  Folder,
  MessageSquare,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Palette,
  Globe,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/contexts/ThemeContext";
import { toast } from "sonner";

const tabs = [
  { id: "servers", label: "MCP Servers", icon: Server },
  { id: "api", label: "API Keys", icon: Key },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "profile", label: "Profile", icon: User },
  { id: "policies", label: "Security Policies", icon: Shield },
];

const connectedServers: { id: number | string; label: string; requests: number; icon: typeof Plus }[] = [];



export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("servers");
  const [showKeys, setShowKeys] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [removed, setRemoved] = useStored<(string | number)[]>("gm-removed", []);
  const [servers, setServers] = useStored<string[]>("gm-servers", []);
  const [newKey, setNewKey] = useState("");
  const [policies, setPolicies] = useStored<number>("gm-policies", 0);
  const [prefs, setPrefs] = useStored<Record<string, boolean>>("gm-prefs", {});
  const [profile, setProfile] = useStored<Record<string, string>>("gm-profile", {});

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your GuardianMesh configuration</p>
      </div>

      {/* Tab navigation */}
      <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? "text-teal border border-transparent"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/30 border border-transparent"
              }`}
            >
              {activeTab === tab.id && <motion.span layoutId="tab" className="absolute inset-0 rounded-lg bg-teal/15 border border-teal/30" transition={{ type: "spring", stiffness: 350, damping: 26 }} />}
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* MCP Servers */}
        {activeTab === "servers" && (
          <div className="space-y-4">
            <Card className="bg-card/60 border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-foreground">Connected MCP Servers</CardTitle>
                  <Button onClick={() => { setServers([...servers, `Custom MCP ${servers.length + 1}`]); toast.success("Server added"); }} size="sm" className="bg-teal text-background hover:bg-teal/90 text-xs">
                    <Plus size={14} className="mr-1.5" /> Add Server
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {[...connectedServers, ...servers.map((label) => ({ icon: Plus, id: label, label, requests: 0 }))].filter((x) => !removed.includes(x.id)).map((server) => {
                  const Icon = server.icon;
                  return (
                    <div key={server.id} className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/30">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-teal/10 flex items-center justify-center">
                          <Icon size={18} className="text-teal" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{server.label}</p>
                          <p className="text-xs text-muted-foreground">{server.requests} requests monitored</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className="text-[10px] bg-teal/20 text-teal border-teal/30">
                          <div className="w-1.5 h-1.5 rounded-full bg-teal mr-1.5" />
                          Connected
                        </Badge>
                        <Button aria-label="Remove" onClick={() => setRemoved([...removed, server.id])} variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground">
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        )}

        {/* API Keys */}
        {activeTab === "api" && (
          <div className="space-y-4">
            <Card className="bg-card/60 border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-foreground">API Keys</CardTitle>
                  <Button onClick={() => { fetch("/api/key", { method: "POST" }).then((r) => r.json()).then((d) => { setNewKey(d.key); toast.success("Key created. Copy it now, it is shown once."); }); }} size="sm" className="bg-teal text-background hover:bg-teal/90 text-xs">
                    <Plus size={14} className="mr-1.5" /> Generate Key
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {newKey ? (
                  <div className="space-y-2">
                    <p className="break-all font-mono text-xs text-foreground">{showKeys ? newKey : "gm_••••••••••••"}</p>
                    <Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(newKey).then(() => toast.success("Key copied!"))}><Copy size={14} className="mr-1.5" /> Copy</Button>
                  </div>
                ) : <p className="text-xs text-muted-foreground">Generate a key to send scans to POST /api/scan. A new key replaces the old one.</p>}
                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => setShowKeys(!showKeys)}
                    className="text-xs text-muted-foreground flex items-center gap-1 hover:text-foreground"
                  >
                    {showKeys ? <EyeOff size={13} /> : <Eye size={13} />}
                    {showKeys ? "Hide" : "Show"} keys
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Notifications */}
        {activeTab === "notifications" && (
          <Card className="bg-card/60 border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-foreground">Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Critical threat alerts", desc: "Immediate notification for blocked threats", enabled: true },
                { label: "Daily summary", desc: "Receive daily digest of all MCP activity", enabled: true },
                { label: "Policy violation alerts", desc: "Alert when agents violate security policies", enabled: true },
                { label: "New server connection", desc: "Notify when new MCP servers are connected", enabled: false },
                { label: "Weekly report", desc: "Comprehensive weekly security report", enabled: true },
                { label: "System health alerts", desc: "Alert on infrastructure issues", enabled: true },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/30">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch checked={prefs[item.label] ?? item.enabled} onCheckedChange={(v) => { setPrefs({ ...prefs, [item.label]: v }); toast.info("Preference saved"); }} />
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Profile */}
        {activeTab === "profile" && (
          <div className="space-y-4">
            <Card className="bg-card/60 border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-foreground">Profile Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-lg bg-background/30 border border-border/30">
                  <div className="w-14 h-14 rounded-full bg-teal/20 flex items-center justify-center text-teal font-bold text-lg">
                    GM
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Security Admin</p>
                    <p className="text-xs text-muted-foreground">admin@guardianmesh.ai</p>
                    <p className="text-xs text-muted-foreground mt-1">Enterprise Plan — 12 MCP servers</p>
                  </div>
                  <Button onClick={() => toast.success("Profile saved")} variant="outline" size="sm" className="ml-auto border-border/50">
                    <Edit3 size={14} className="mr-1.5" /> Save
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">Full Name</label>
                    <Input value={profile["Security Admin"] ?? "Security Admin"} onChange={(e) => setProfile({ ...profile, "Security Admin": e.target.value })} className="bg-background/50 border-border/50 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">Email</label>
                    <Input value={profile["admin@guardianmesh.ai"] ?? "admin@guardianmesh.ai"} onChange={(e) => setProfile({ ...profile, "admin@guardianmesh.ai": e.target.value })} className="bg-background/50 border-border/50 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">Organization</label>
                    <Input value={profile["GuardianMesh Corp"] ?? "GuardianMesh Corp"} onChange={(e) => setProfile({ ...profile, "GuardianMesh Corp": e.target.value })} className="bg-background/50 border-border/50 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">Role</label>
                    <Input value={profile["Security Engineer"] ?? "Security Engineer"} onChange={(e) => setProfile({ ...profile, "Security Engineer": e.target.value })} className="bg-background/50 border-border/50 text-sm" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/60 border-border/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Palette size={16} className="text-teal" />
                  Appearance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/30">
                  <div className="flex items-center gap-3">
                    {theme === "dark" ? <Moon size={18} className="text-teal" /> : <Sun size={18} className="text-teal" />}
                    <div>
                      <p className="text-sm font-medium text-foreground">Theme</p>
                      <p className="text-xs text-muted-foreground">Currently: {theme === "dark" ? "Dark" : "Light"}</p>
                    </div>
                  </div>
                  <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Security Policies */}
        {activeTab === "policies" && (
          <Card className="bg-card/60 border-border/50">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-foreground">Security Policies (examples)</CardTitle>
                <Button onClick={() => { setPolicies(policies + 1); toast.success("Policy added"); }} size="sm" className="bg-teal text-background hover:bg-teal/90 text-xs">
                  <Plus size={14} className="mr-1.5" /> New Policy
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { id: "POL-001", name: "No system prompt modification", scope: "All MCP servers", enforcement: "Strict", violations: 0 },
                { id: "POL-002", name: "Rate limiting — 100 req/min", scope: "All agents", enforcement: "Enforced", violations: 0 },
                { id: "POL-003", name: "No unauthorized tool access", scope: "All MCP servers", enforcement: "Strict", violations: 0 },
                { id: "POL-004", name: "Data classification check", scope: "Database MCP", enforcement: "Warn", violations: 0 },
                { id: "POL-005", name: "No credential exposure", scope: "All agents", enforcement: "Strict", violations: 0 },
                { id: "POL-006", name: "Prompt sanitization", scope: "All MCP servers", enforcement: "Enforced", violations: 0 },
                { id: "POL-007", name: "Input sanitization required", scope: "Filesystem MCP", enforcement: "Warn", violations: 0 },
              ...Array.from({ length: policies }, (_, i) => ({ id: `POL-${String(i + 8).padStart(3, "0")}`, name: "New custom policy", scope: "All agents", enforcement: "Warn", violations: 0 })),
              ].map((policy) => (
                <div key={policy.id} className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/30">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-8 rounded-full ${
                      policy.enforcement === "Strict" ? "bg-crimson" :
                      policy.enforcement === "Enforced" ? "bg-teal" :
                      "bg-amber"
                    }`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-muted-foreground">{policy.id}</span>
                        <span className="text-sm font-medium text-foreground">{policy.name}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{policy.scope} (example, not enforced yet)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className={`text-[10px] ${
                      policy.enforcement === "Strict" ? "border-crimson/30 text-crimson" :
                      policy.enforcement === "Enforced" ? "border-teal/30 text-teal" :
                      "border-amber/30 text-amber"
                    }`}>
                      {policy.enforcement}
                    </Badge>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground">
                      <Edit3 size={14} />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
}
