import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotionConfig, useScroll } from "framer-motion";
import { FLOW } from "./data";
import { DISPLAY, MONO } from "./styles";
import { Tag } from "./ui";
import { pad } from "./useCountdown";

/**
 * busybox-style pinned process.
 * The section is tall; its inner block sticks below the 80px navbar while you scroll,
 * and the giant step number (01 → 05) changes with scroll progress.
 */
export default function EventFlow() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(FLOW.length - 1, Math.max(0, Math.floor(p * FLOW.length)));
    setActive((cur) => (cur === next ? cur : next));
  });

  const step = FLOW[active];
  // MotionConfig "user" only skips transforms; filter would still animate, so drop the blur explicitly
  const reduced = useReducedMotionConfig(); // respects OS setting AND the footer "Pause motion" button
  const blur = (px: number) => (reduced ? {} : { filter: `blur(${px}px)` });

  return (
    <section ref={ref} id="flow" aria-labelledby="flow-title" className="relative scroll-mt-20" style={{ height: `${FLOW.length * 75 + 25}vh` }}>
      {/* full list for screen readers (the visual version only shows one step at a time) */}
      <ol className="sr-only">
        {FLOW.map((s, i) => (
          <li key={s.title}>
            Step {i + 1}: {s.title}. {s.text}
          </li>
        ))}
      </ol>

      <div aria-hidden className="sticky top-20 flex h-[calc(100svh-5rem)] flex-col items-center justify-center overflow-hidden px-5 text-center">
        {/* vertical hairlines */}
        <div className="pointer-events-none absolute inset-0 flex justify-between px-[8%] opacity-40">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="w-px bg-gradient-to-b from-transparent via-[#D9A43B]/25 to-transparent" />
          ))}
        </div>
        {/* warm glow */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,164,59,.14),transparent_65%)]" />

        <Tag>Event flow</Tag>
        <h2 id="flow-title" className={`${DISPLAY} mt-4 text-[clamp(1.4rem,3vw,2rem)] leading-tight`}>
          From check-in
          <br />
          to winning pitch
        </h2>

        {/* giant number */}
        <div className="relative mt-4 h-[clamp(7rem,22vw,14rem)] w-full">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={active}
              className={`${DISPLAY} absolute inset-0 bg-gradient-to-b from-[#F2C66D] to-[#8A6418] bg-clip-text text-[clamp(7rem,22vw,14rem)] leading-none text-transparent`}
              initial={{ y: "60%", opacity: 0, ...blur(8) }}
              animate={{ y: "0%", opacity: 1, ...blur(0) }}
              exit={{ y: "-60%", opacity: 0, ...blur(8) }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              {pad(active + 1)}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* step label + text. popLayout, not "wait": "wait" can stick on a stale step when keys change faster than the exit (fast scroll / fling) */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="flex min-h-[8.5rem] flex-col items-center"
          >
            <span className="mb-1 h-5 w-px bg-[#D9A43B]" />
            <span className={`border border-[#D9A43B] px-3 py-1 text-xs text-[#F4EBDD] ${MONO}`}>{step.title}</span>
            <p className="mt-4 max-w-sm text-[#B9AE9C]">{step.text}</p>
          </motion.div>
        </AnimatePresence>

        {/* progress ticks */}
        <div className="absolute bottom-8 flex items-center gap-2">
          {FLOW.map((s, i) => (
            <span
              key={s.title}
              className={`h-1 transition-all duration-500 ${i === active ? "w-10 bg-[#D9A43B]" : i < active ? "w-4 bg-[#D9A43B]/60" : "w-4 bg-[#D9A43B]/20"}`}
            />
          ))}
          <span className={`ml-3 text-[0.6rem] text-[#B9AE9C] ${MONO}`}>
            {pad(active + 1)} / {pad(FLOW.length)}
          </span>
        </div>
      </div>
    </section>
  );
}
