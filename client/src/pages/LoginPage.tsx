import { useState } from "react";
import { useLocation } from "wouter";
import { Shield, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export default function LoginPage() {
  const [, go] = useLocation();
  const [email, setEmail] = useState(""), [pw, setPw] = useState(""), [show, setShow] = useState(false), [error, setError] = useState("");
  const score = [pw.length >= 8, /[A-Z]/.test(pw), /\d/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length;
  const [mode, setMode] = useState<"login" | "register">("login");
  const submit = async () => { if (!/^\S+@\S+$/.test(email) || pw.length < 8) return setError("Enter an email and at least 8 characters."); const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw }) }).catch(() => null);
    if (!r?.ok) return setError((await r?.json().catch(() => null))?.error || "Server not reachable");
    go("/dashboard"); };
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-7 shadow-2xl space-y-4">
        <Shield className="h-10 w-10 text-teal" />
        <h1 className="font-display text-2xl font-bold text-foreground">Sign in to GuardianMesh</h1>
        <p className="text-xs text-muted-foreground">Your scans are private to your account.</p>
        <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <div className="relative">
          <Input type={show ? "text" : "password"} placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
          <button aria-label="Show password" onClick={() => setShow(!show)} className="absolute right-3 top-2.5 text-muted-foreground">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
        </div>
        <div className="flex gap-1">{[0, 1, 2, 3].map((k) => <div key={k} className={`h-1.5 flex-1 rounded transition-colors ${k < score ? (score < 3 ? "bg-amber" : "bg-teal") : "bg-muted"}`} />)}</div>
        <p className="text-xs text-muted-foreground">{error || ["Too weak", "Weak", "Fair", "Good", "Strong"][score]}</p>
        <Button onClick={submit} className="w-full bg-teal text-background hover:bg-teal/90">{mode === "login" ? "Sign in" : "Create account"}</Button>
        <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} className="w-full text-xs text-teal">{mode === "login" ? "New here? Create an account" : "Have an account? Sign in"}</button>
      </div>
    </div>
  );
}
