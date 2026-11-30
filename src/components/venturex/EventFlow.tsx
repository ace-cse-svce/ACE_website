import { useId, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotionConfig,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import { FLOW } from "./data";
import { DISPLAY, MONO } from "./styles";
import { Tag } from "./ui";
import { pad } from "./useCountdown";

const N = FLOW.length;
/** First 15% of the scroll is the headline intro; the steps share the rest. */
const INTRO = 0.15;
const STEP = (1 - INTRO) / N;
/** Progress value at the middle of each step → where the dot sits on the track. */
const STOPS = FLOW.map((_, i) => INTRO + (i + 0.5) * STEP);
const XS = FLOW.map((_, i) => (i / (N - 1)) * 100);

/*
 * Sizes follow the screen so the panel is filled on phones and never overflows on short laptops.
 * HEAD_FS: headline font size. After the intro it is scaled to 0.55 → 2 lines take ≈ 1.05 × HEAD_FS.
 * BODY_TOP: just under the shrunk headline (2rem padding + tag + gap = 4.75rem).
 * NUM_FS: giant number gets what is left after the headline, the step text (~12rem) and the track (~8.5rem);
 *   34vw keeps it medium-sized on phones (wider screens hit the 15rem cap first, so they are unchanged);
 *   100svh - 35.5rem keeps it from pushing the step text into the headline on short phones (iPhone SE);
 *   the "+ max(0px, 100vw - 640px)" switches that limit off on screens wider than a phone.
 */
const HEAD_FS = "clamp(1.9rem, min(6vw, 10svh), 4.8rem)";
const BODY_TOP = `calc(4.75rem + 1.05 * ${HEAD_FS})`;
const NUM_FS = `clamp(3.5rem, min(34vw, calc(100svh - 30.25rem - 1.05 * ${HEAD_FS}), calc(100svh - 35.5rem + max(0px, 100vw - 640px))), 15rem)`;

/**
 * busybox-style pinned process.
 * Tall wrapper + sticky panel below the 80px navbar. The headline starts big in the middle,
 * then shrinks to the top; the giant step number, label and a dot on the track follow scroll progress.
 */
export default function EventFlow() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(N - 1, Math.max(0, Math.floor((p - INTRO) / STEP)));
    setActive((cur) => (cur === next ? cur : next));
  });

  // headline: big + centred → small at the top
  const headScale = useTransform(scrollYProgress, [0, INTRO], [1, 0.55]);
  const headY = useTransform(scrollYProgress, [0, INTRO], ["24svh", "0svh"]);
  const bodyOpacity = useTransform(scrollYProgress, [INTRO * 0.55, INTRO], [0, 1]);

  // dot on the track: per-step coordinates, smoothed with a spring (raw value when motion is reduced)
  const rawX = useTransform(scrollYProgress, STOPS, XS);
  const springX = useSpring(rawX, { stiffness: 140, damping: 24, mass: 0.6 });
  const reduced = useReducedMotionConfig(); // respects OS setting
  const x = reduced ? rawX : springX;
  const dotX = useMotionTemplate`${x}%`;
  const fill = useTransform(x, [0, 100], [0, 1]);

  const step = FLOW[active];
  const gradId = `vx-num-${useId().replace(/:/g, "")}`; // no ":" so url(#id) resolves everywhere

  return (
    <section ref={ref} id="flow" aria-labelledby="flow-title" className="relative scroll-mt-20" style={{ height: `${N * 80 + 50}vh` }}>
      {/* full list for screen readers (the visual version only shows one step at a time) */}
      <ol className="sr-only">
        {FLOW.map((s, i) => (
          <li key={s.title}>
            Step {i + 1}: {s.title}. {s.text}
          </li>
        ))}
      </ol>

      <div aria-hidden className="sticky top-20 flex h-[calc(100svh-5rem)] flex-col items-center overflow-hidden px-5 pt-8 text-center">
        {/* vertical hairlines */}
        <div className="pointer-events-none absolute inset-0 flex justify-between px-[8%] opacity-40">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="w-px bg-gradient-to-b from-transparent via-[#D9A43B]/25 to-transparent" />
          ))}
        </div>
        {/* warm glow */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,164,59,.16),transparent_65%)]" />

        {/* headline (intro) */}
        <motion.div style={{ y: headY }} className="relative z-10 flex flex-col items-center">
          <Tag>Event flow</Tag>
          <motion.h2
            id="flow-title"
            style={{ scale: headScale, transformOrigin: "50% 0%", fontSize: HEAD_FS }}
            className={`${DISPLAY} mt-4 leading-[0.95]`}
          >
            From check-in
            <br />
            <span className="bg-gradient-to-b from-[#FFC72C] to-[#B8862A] bg-clip-text pr-[0.15em] text-transparent">to winning pitch</span>
          </motion.h2>
        </motion.div>

        {/* step body */}
        <motion.div style={{ opacity: bodyOpacity, top: BODY_TOP }} className="absolute inset-x-0 bottom-56 flex flex-col sm:bottom-36 items-center justify-center px-5">
          {/* giant number */}
          <div className="relative w-full" style={{ height: NUM_FS }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={active}
                className="absolute inset-0 will-change-transform"
                // transform + opacity only (GPU); a blur filter on this huge gradient text made it stutter
                initial={{ y: "35%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-35%", opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* SVG text: the baseline sits at an exact point (86% of the box), so the digits fill the box the same way
                    on every device. As HTML text its position depended on each phone's font metrics, which either
                    clipped the bottom or let it overlap the step label. Digits are ~0.7em tall → 16%..86%. */}
                <svg aria-hidden className="h-full w-full overflow-visible">
                  <defs>
                    <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFC72C" />
                      <stop offset="100%" stopColor="#8A6418" />
                    </linearGradient>
                  </defs>
                  <text
                    x="50%"
                    y="86%"
                    textAnchor="middle"
                    fill={`url(#${gradId})`}
                    className={DISPLAY}
                    style={{ fontSize: NUM_FS }}
                  >
                    {pad(active + 1)}
                  </text>
                </svg>
              </motion.span>
            </AnimatePresence>
          </div>

          {/* step label + text. popLayout, not "wait": "wait" can stick on a stale step when keys change faster than the exit (fast scroll / fling) */}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <span className="mb-1 h-5 w-px bg-[#D9A43B]" />
              <span className={`border border-[#D9A43B] px-4 py-1.5 text-sm text-[#FFFFFF] sm:text-base ${MONO}`}>{step.title}</span>
              <p className="mt-3 max-w-md text-base text-[#A3A3A3] sm:mt-4 sm:text-xl">{step.text}</p>
            </motion.div>
          </AnimatePresence>

          {/* scroll hint */}
          <p className={`mt-3 flex items-center gap-2 text-[0.7rem] text-[#A3A3A3]/80 sm:mt-6 ${MONO}`}>
            {active === N - 1 ? "Keep scrolling" : "Scroll down"}
            <motion.span animate={{ y: [0, 4, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
              <ArrowDown className="h-3.5 w-3.5 text-[#D9A43B]" />
            </motion.span>
          </p>
        </motion.div>

        {/* track: one node per step, a gold fill and a dot that follows scroll */}
        <motion.div style={{ opacity: bodyOpacity }} className="absolute inset-x-0 bottom-44 mx-auto sm:bottom-24 w-[min(56rem,calc(100%-3rem))]">
          <div className="relative h-px bg-[#D9A43B]/25">
            <motion.div style={{ scaleX: fill }} className="absolute inset-0 origin-left bg-[#D9A43B]" />
            {FLOW.map((s, i) => (
              <div key={s.title} className="absolute top-0 -translate-x-1/2" style={{ left: `${XS[i]}%` }}>
                <span
                  className={`block h-2.5 w-2.5 -translate-y-1/2 rotate-45 border transition-colors duration-300 motion-reduce:transition-none ${
                    i <= active ? "border-[#D9A43B] bg-[#D9A43B]" : "border-[#D9A43B]/50 bg-[#000000]"
                  }`}
                />
                <span
                  className={`absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap text-[0.7rem] transition-colors duration-300 motion-reduce:transition-none ${MONO} ${
                    i === active ? "text-[#FFC72C]" : "text-[#A3A3A3]/60"
                  }`}
                >
                  {pad(i + 1)}
                  <span className="hidden md:inline"> · {s.title}</span>
                </span>
              </div>
            ))}
            {/* moving dot */}
            {/* moved with a transform (x = % of the track width), not `left`, so it never triggers layout */}
            <motion.div style={{ x: dotX }} className="pointer-events-none absolute inset-0 will-change-transform">
              <span className="absolute left-0 top-0 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#FFC72C] shadow-[0_0_18px_4px_rgba(255,199,44,.55)]" />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
