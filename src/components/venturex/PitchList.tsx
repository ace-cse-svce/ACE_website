import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PITCH_POINTS } from "./data";
import { DISPLAY, MONO } from "./styles";
import { Reveal, Title } from "./ui";
import { pad } from "./useCountdown";

/** Sweep length (matches duration-500) + a little margin. */
const HOLD_MS = 550;

/**
 * miguelrecio-style project list: numbered rows with a giant title.
 * Hover — and, while scrolling, the row closest to the middle of the screen — gets a gold fill
 * sweeping in from the left with black text. So the gold moves down the list row by row as you scroll.
 */
export default function PitchList() {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    let frame = 0;
    let timer = 0;
    let current: number | null = null;
    let changedAt = 0;
    // switch rows only after the 500 ms sweep has finished, so a started fill always completes
    const commit = (next: number | null) => {
      if (next === current) return;
      const wait = HOLD_MS - (performance.now() - changedAt);
      if (current !== null && wait > 0) {
        window.clearTimeout(timer);
        timer = window.setTimeout(update, wait);
        return;
      }
      current = next;
      changedAt = performance.now();
      setActive(next);
    };
    const update = () => {
      frame = 0;
      const list = listRef.current;
      if (!list) return;
      const mid = window.innerHeight / 2;
      const box = list.getBoundingClientRect();
      // only while the middle of the screen is over the list
      if (box.top > mid || box.bottom < mid) {
        commit(null);
        return;
      }
      // the row whose centre is closest to the middle of the screen → never skips a row
      let best = 0;
      let bestDist = Infinity;
      Array.from(list.children).forEach((row, i) => {
        const r = row.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      commit(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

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

        <ol ref={listRef} className="mt-14 border-t border-[#D9A43B]/20">
          {PITCH_POINTS.map((p, i) => (
            <motion.li
              key={p.title}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.05, ease: [0.22, 1, 0.36, 1] }}
              data-active={active === i}
              className="group relative overflow-hidden border-b border-[#D9A43B]/20"
            >
              {/* gold sweep */}
              <span
                aria-hidden
                className="absolute inset-0 origin-left scale-x-0 bg-[#D9A43B] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100 group-data-[active=true]:scale-x-100 motion-reduce:transition-none"
              />

              <div className="relative grid grid-cols-[2.25rem_1fr_auto] items-center gap-x-4 gap-y-1 py-5 sm:grid-cols-[4rem_1.1fr_1fr_auto] sm:py-6">
                <span className={`text-xs text-[#A3A3A3] transition-colors duration-300 group-hover:delay-200 group-hover:text-[#000000] group-data-[active=true]:delay-200 group-data-[active=true]:text-[#000000] ${MONO}`}>
                  {pad(i + 1)}
                </span>

                <h3
                  className={`${DISPLAY} text-[clamp(1.2rem,3vw,2.4rem)] leading-none transition-colors duration-300 group-hover:delay-200 group-hover:text-[#000000] group-data-[active=true]:delay-200 group-data-[active=true]:text-[#000000]`}
                >
                  {p.title}
                </h3>

                <ArrowRight
                  aria-hidden
                  className="col-start-3 row-span-2 h-6 w-6 text-[#D9A43B] transition duration-300 group-hover:delay-200 group-data-[active=true]:delay-200 group-hover:-rotate-45 group-hover:translate-x-1 group-hover:text-[#000000] group-data-[active=true]:-rotate-45 group-data-[active=true]:translate-x-1 group-data-[active=true]:text-[#000000] motion-reduce:transition-none sm:col-start-4 sm:row-span-1"
                />

                <p className="col-start-2 text-sm text-[#A3A3A3] transition-colors duration-300 group-hover:delay-200 group-hover:text-[#000000] group-data-[active=true]:delay-200 group-data-[active=true]:text-[#000000] sm:col-start-3 sm:row-start-1">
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
