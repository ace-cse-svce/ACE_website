import type { CSSProperties } from "react";

/* Design tokens (poster theme). Kept separate from ui.tsx so fast-refresh lint stays clean. */
export const GOLD = "text-[#D9A43B]";
export const DISPLAY = "font-['Montserrat',system-ui,sans-serif] font-black italic uppercase tracking-[-0.02em]";
export const MONO = "font-['JetBrains_Mono',ui-monospace,monospace] uppercase tracking-[0.14em]";
export const speckles: CSSProperties = {
  backgroundImage: [
    "radial-gradient(circle at 20% 30%, rgba(217,164,59,.55) 0 1px, transparent 1.5px)",
    "radial-gradient(circle at 70% 60%, rgba(217,164,59,.45) 0 1px, transparent 1.5px)",
    "radial-gradient(circle at 40% 80%, rgba(255,199,44,.35) 0 1px, transparent 1.5px)",
  ].join(","),
  backgroundSize: "37px 41px, 53px 47px, 71px 67px",
};
