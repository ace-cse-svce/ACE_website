import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PITCH_POINTS } from "./data";
import { DISPLAY, MONO } from "./styles";
import { Reveal, Title } from "./ui";
import { pad } from "./useCountdown";

/**
 * miguelrecio-style project list: numbered rows with a giant title.
 * A row turns gold only while the mouse is over it (gold sweep from the left, text turns black).
 */
export default function PitchList() {
  return (
    <section id="pitch" className="scroll-mt-20 py-24 md:py-32">
      <div className="mx-auto max-w-[100rem] px-5 lg:px-10">
        <div className="grid items-end gap-6 lg:grid-cols-2">
          <Title tag="Your deck must answer" white="What to" gold="pitch." />
          <Reveal>
            <p className={`text-[0.7rem] text-[#A3A3A3] lg:text-right ${MONO}`}>
              {PITCH_POINTS.length} questions · cover all of them
            </p>
          </Reveal>
        </div>

        <ol className="mt-14 border-t border-[#D9A43B]/20">
          {PITCH_POINTS.map((p, i) => (
            <motion.li
              key={p.title}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{
                duration: 0.5,
                delay: (i % 3) * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group relative overflow-hidden border-b border-[#D9A43B]/20"
            >
              {/* gold sweep on hover */}
              <span
                aria-hidden
                className="absolute inset-0 origin-left scale-x-0 bg-[#D9A43B] transition-transform duration-500 [transition-timing-function:cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
              />

              <div className="relative grid grid-cols-[2.25rem_1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-5 sm:grid-cols-[4rem_1.1fr_1fr_auto] sm:px-8 sm:py-6 lg:px-10">
                <span
                  className={`text-xs text-[#A3A3A3] transition-colors duration-200 group-hover:text-[#000000] ${MONO}`}
                >
                  {pad(i + 1)}
                </span>

                <h3
                  className={`${DISPLAY} text-[clamp(1.2rem,3vw,2.4rem)] leading-none transition-colors duration-200 group-hover:text-[#000000]`}
                >
                  {p.title}
                </h3>

                <ArrowRight
                  aria-hidden
                  className="col-start-3 row-span-2 h-6 w-6 text-[#D9A43B] transition duration-200 group-hover:-rotate-45 group-hover:translate-x-1 group-hover:text-[#000000] motion-reduce:transition-none sm:col-start-4 sm:row-span-1"
                />

                <p className="col-start-2 text-sm text-[#A3A3A3] transition-colors duration-200 group-hover:text-[#000000] sm:col-start-3 sm:row-start-1">
                  {p.text}
                </p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
