import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import { EVENT } from "./data";

const SESSION_KEY = "venturex-preloaded";

/** Decide once, on first render, whether the preloader should run. */
function shouldShow(reduced: boolean | null) {
  if (typeof window === "undefined") return false;
  if (reduced) return false; // honour reduced motion
  if (window.location.hash) return false; // deep link like #register → go straight there
  try {
    return !sessionStorage.getItem(SESSION_KEY); // once per browser session
  } catch {
    return true;
  }
}

type Props = {
  /** Called once when the page is ready to animate in (immediately if the preloader is skipped). */
  onDone: () => void;
};

/**
 * Loading screen: ACE logo with a 000% → 100% counter in the centre.
 * Covers the fixed site navbar, locks scroll while visible, exits with an upward wipe.
 */
export default function Preloader({ onDone }: Props) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(() => shouldShow(reduced));
  const [pct, setPct] = useState(0);

  // Skipped → tell the page immediately
  useEffect(() => {
    if (!visible) onDone();
    // run only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Run the counter
  useEffect(() => {
    if (!visible) return;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    const ctrl = animate(0, 100, {
      duration: 1.8,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setPct(Math.round(v)),
      onComplete: () => {
        try {
          sessionStorage.setItem(SESSION_KEY, "1");
        } catch {
          /* private mode – ignore */
        }
        window.setTimeout(() => setVisible(false), 250);
      },
    });

    return () => {
      ctrl.stop();
      html.style.overflow = prevOverflow;
    };
  }, [visible]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          key="venturex-preloader"
          role="status"
          aria-live="polite"
          aria-label={`Loading ${EVENT.name}, ${pct} percent`}
          className="fixed inset-0 z-[9999] grid place-items-center overflow-hidden bg-[linear-gradient(180deg,#000000_0%,#1A1206_55%,#5A3E0C_100%)]"
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
          {/* ACE logo + percentage, centred */}
          <div className="flex flex-col items-center gap-6">
            <motion.img
              src="/ace_logo.png"
              alt=""
              aria-hidden
              width={112}
              height={112}
              className="h-24 w-24 object-contain sm:h-28 sm:w-28"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            />
            <span
              aria-hidden
              className="font-['JetBrains_Mono',ui-monospace,monospace] text-[clamp(2.4rem,9vw,5rem)] font-light leading-none tabular-nums text-[#FFFFFF]"
            >
              {String(pct).padStart(3, "0")}%
            </span>
          </div>

          {/* progress hairline */}
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-[#D9A43B]/20">
            <span className="block h-full bg-[#FFC72C]" style={{ width: `${pct}%` }} />
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
