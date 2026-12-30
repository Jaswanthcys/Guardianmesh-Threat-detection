import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Shield } from "lucide-react";
export default function Intro() {
  const [on, setOn] = useState(true);
  useEffect(() => { const t = setTimeout(() => setOn(false), 1500); return () => clearTimeout(t); }, []);
  return (<AnimatePresence>{on && (
    <motion.div exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-background">
      <motion.div animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 1 }}><Shield className="h-14 w-14 text-teal" /></motion.div>
      <p className="font-display text-xl font-bold text-foreground">GuardianMesh</p>
      <div className="h-1 w-40 overflow-hidden rounded bg-muted"><motion.div className="h-full bg-teal" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 1.4 }} /></div>
    </motion.div>)}</AnimatePresence>);
}
