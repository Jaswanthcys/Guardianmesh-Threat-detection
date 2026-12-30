import { motion } from "framer-motion";
const stages = ["Developer", "Agent", "Mesh", "Detect", "Score", "Decide", "Block"];
export default function Pipeline({ step }: { step: number }) {
  const i = Math.min(step, stages.length - 1), x = (i / (stages.length - 1)) * 100, hot = i >= 3;
  return (
    <div className="sticky top-16 z-10 mb-4 rounded-xl border border-border bg-card px-8 pt-6 pb-3 shadow-lg">
      <div className="relative h-1 rounded bg-muted">
        <motion.div className={`h-full rounded ${hot ? "bg-crimson" : "bg-teal"}`} animate={{ width: `${x}%` }} transition={{ duration: 0.9 }} />
        <motion.div className={`absolute -top-2 -ml-2.5 h-5 w-5 rounded-full ${hot ? "bg-crimson" : "bg-teal"}`} animate={{ left: `${x}%`, boxShadow: [`0 0 4px 2px currentColor`, `0 0 22px 8px currentColor`, `0 0 4px 2px currentColor`] }} style={{ color: hot ? "#ef4444" : "#2dd4bf" }} transition={{ left: { type: "spring", stiffness: 70 }, boxShadow: { repeat: Infinity, duration: 0.9 } }} />
      </div>
      <div className="mt-3 flex justify-between text-[10px]">{stages.map((s, k) => <span key={s} className={k <= i ? "text-foreground font-semibold" : "text-muted-foreground"}>{s}</span>)}</div>
      {i === stages.length - 1 && <motion.p initial={{ scale: 2.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-2 text-center font-display font-bold text-crimson">ATTACK BLOCKED</motion.p>}
    </div>
  );
}
