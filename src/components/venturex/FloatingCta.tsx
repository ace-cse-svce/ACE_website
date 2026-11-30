import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Timer } from "lucide-react";
import { EVENT } from "./data";
import { MONO } from "./styles";
import { SwapButton } from "./ui";
import { pad, useCountdown } from "./useCountdown";

/** Sections where the pill would be in the way. */
const HIDE_OVER = ["register", "contact", "vx-footer"];

/**
 * miguelrecio "Book a call" pill, fixed at the bottom centre.
 * Appears after the hero; hides over the register form, the closing CTA and the footer.
 */
export default function FloatingCta() {
  const [pastHero, setPastHero] = useState(false);
  const [overHidden, setOverHidden] = useState(false);
  const t = useCountdown(EVENT.startsAt);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
        setOverHidden(visible.size > 0);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    HIDE_OVER.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  const show = pastHero && !overHidden && !t.done;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4"
        >
          <div
            className={`pointer-events-auto flex items-center gap-3 rounded-full border border-[#D9A43B]/50 bg-[#000000]/90 p-1 pl-5 text-[0.68rem] shadow-[0_12px_40px_rgba(0,0,0,.6)] backdrop-blur ${MONO}`}
          >
            <span className="flex items-center gap-2 tabular-nums text-[#FFFFFF]" aria-label="Time left until VentureX">
              <Timer aria-hidden className="h-3.5 w-3.5 text-[#D9A43B]" />
              {pad(t.days)}d {pad(t.hours)}h {pad(t.mins)}m
            </span>
            <SwapButton href="#register" size="sm" label="Register" hoverLabel="Join" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
