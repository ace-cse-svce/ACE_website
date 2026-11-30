import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { FAQS } from "./data";
import { MONO } from "./styles";
import { Title } from "./ui";
import { pad } from "./useCountdown";

/** miguelrecio-style FAQ: numbered rows, square +/− toggle, one open at a time. */
export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduced = useReducedMotionConfig();
  const uid = useId();

  return (
    <section id="faq" className="scroll-mt-20 py-24 md:py-32">
      <div className="mx-auto grid max-w-[100rem] gap-12 px-5 lg:px-10 lg:grid-cols-[.8fr_1.2fr]">
        <Title tag="FAQ" white="Your questions" gold="answered." />

        <div className="border-t border-[#D9A43B]/20">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            const btnId = `${uid}-q${i}`;
            const panelId = `${uid}-a${i}`;
            return (
              <div key={f.q} className="border-b border-[#D9A43B]/20">
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="group flex w-full items-center gap-5 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FFC72C]"
                  >
                    <span className={`text-xs text-[#D9A43B] ${MONO}`}>{pad(i + 1)}</span>
                    <span className={`flex-1 text-lg font-semibold transition-colors ${isOpen ? "text-[#FFC72C]" : "group-hover:text-[#FFC72C]"}`}>{f.q}</span>
                    <span
                      aria-hidden
                      className={`grid h-8 w-8 shrink-0 place-items-center border transition-colors ${isOpen ? "border-[#D9A43B] bg-[#D9A43B] text-[#000000]" : "border-[#D9A43B]/40 text-[#D9A43B]"}`}
                    >
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      // height is not a transform → handle reduced motion ourselves
                      transition={{ duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 pl-10 pr-12 text-[#A3A3A3]">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
