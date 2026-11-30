import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { EVENT } from "./data";
import { DISPLAY, MONO } from "./styles";
import { SwapButton } from "./ui";

/**
 * Page-level sign-off (sits ABOVE the site's own footer).
 * Mono info row + giant VENTUREX wordmark rising from the bottom.
 */
export default function VentureXFooter() {
  return (
    <section id="vx-footer" aria-label="VentureX sign-off" className="overflow-hidden border-t border-[#D9A43B]/15 bg-[#000000] pt-10">
      <div className={`mx-auto flex max-w-[100rem] flex-col items-center justify-between gap-4 px-5 text-center sm:flex-row sm:flex-wrap sm:text-left lg:px-10 text-[0.62rem] text-[#A3A3A3] ${MONO}`}>
        {/* phones: organiser and department on their own lines instead of a ragged wrap */}
        <span className="leading-relaxed">
          {EVENT.organiser.split(" · ").map((part, i) => (
            <span key={part} className="block sm:inline">
              {i > 0 && <span className="hidden sm:inline"> · </span>}
              {part}
            </span>
          ))}
        </span>
        <span className="hidden md:inline">{EVENT.college}</span>
        <div className="flex gap-2">
          <SwapButton ghost size="sm" href="#top" icon={<ArrowUp className="h-3.5 w-3.5" />} label="Top" hoverLabel="Up" />
        </div>
      </div>

      <motion.p
        aria-hidden
        initial={{ y: "40%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className={`${DISPLAY} mt-6 select-none whitespace-nowrap bg-gradient-to-b from-[#D9A43B] to-[#D9A43B]/5 bg-clip-text text-center pb-[0.08em] text-[15vw] leading-[0.9] text-transparent`}
      >
        {EVENT.name}
      </motion.p>
    </section>
  );
}
