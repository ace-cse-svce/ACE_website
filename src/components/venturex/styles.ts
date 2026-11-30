import type { CSSProperties } from "react";

/* Design tokens (poster theme). Kept separate from ui.tsx so fast-refresh lint stays clean. */
export const GOLD = "text-[#D9A43B]";
export const DISPLAY = "font-['Anton',Impact,sans-serif] uppercase tracking-[0.01em]";
export const MONO = "font-['JetBrains_Mono',ui-monospace,monospace] uppercase tracking-[0.14em]";
export const BTN_GOLD =
  "inline-flex items-center gap-3 border-2 border-[#D9A43B] bg-[#D9A43B] px-6 py-3.5 text-xs font-bold text-[#0B0905] transition hover:bg-[#F2C66D] hover:shadow-[0_0_40px_rgba(217,164,59,.35)] " +
  MONO;
export const BTN_GHOST =
  "inline-flex items-center gap-3 border-2 border-[#D9A43B]/60 px-6 py-3.5 text-xs font-bold text-[#D9A43B] transition hover:border-[#D9A43B] hover:bg-[#D9A43B]/10 " +
  MONO;

export const speckles: CSSProperties = {
  backgroundImage: [
    "radial-gradient(circle at 20% 30%, rgba(217,164,59,.55) 0 1px, transparent 1.5px)",
    "radial-gradient(circle at 70% 60%, rgba(217,164,59,.45) 0 1px, transparent 1.5px)",
    "radial-gradient(circle at 40% 80%, rgba(242,198,109,.35) 0 1px, transparent 1.5px)",
  ].join(","),
  backgroundSize: "37px 41px, 53px 47px, 71px 67px",
};
