import { motion } from "framer-motion";
import { ArrowUp, Pause, Play } from "lucide-react";
import { EVENT } from "./data";
import { DISPLAY, MONO } from "./styles";

type Props = { paused: boolean; onTogglePause: () => void };

/**
 * Page-level sign-off (sits ABOVE the site's own footer).
 * Mono info row + "Pause motion" toggle + giant VENTUREX wordmark rising from the bottom.
 */
export default function VentureXFooter({ paused, onTogglePause }: Props) {
  return (
    <section id="vx-footer" aria-label="VentureX sign-off" className="overflow-hidden border-t border-[#D9A43B]/15 bg-[#000000] pt-10">
      <div className={`mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-4 px-5 lg:px-10 text-[0.62rem] text-[#A3A3A3] ${MONO}`}>
        <span>{EVENT.organiser}</span>
        <span className="hidden md:inline">{EVENT.college}</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onTogglePause}
            aria-pressed={paused}
            className="inline-flex items-center gap-2 border border-[#D9A43B]/30 px-3 py-1.5 transition-colors hover:border-[#D9A43B] hover:text-[#D9A43B]"
          >
            {paused ? <Play aria-hidden className="h-3 w-3" /> : <Pause aria-hidden className="h-3 w-3" />}
            {paused ? "Play motion" : "Pause motion"}
          </button>
          <a href="#top" className="inline-flex items-center gap-2 border border-[#D9A43B]/30 px-3 py-1.5 transition-colors hover:border-[#D9A43B] hover:text-[#D9A43B]">
            Top <ArrowUp aria-hidden className="h-3 w-3" />
          </a>
        </div>
      </div>

      <motion.p
        aria-hidden
        initial={{ y: "40%", opacity: 0 }}
        whileInView={{ y: "18%", opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className={`${DISPLAY} mt-6 select-none whitespace-nowrap bg-gradient-to-b from-[#D9A43B] to-[#D9A43B]/5 bg-clip-text text-center text-[24vw] leading-[0.8] text-transparent`}
      >
        {EVENT.name}
      </motion.p>
    </section>
  );
}
