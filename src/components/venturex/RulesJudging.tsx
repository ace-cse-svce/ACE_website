import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotionConfig } from "framer-motion";
import { Ban } from "lucide-react";
import { CRITERIA, RULES } from "./data";
import { DISPLAY, GOLD, MONO } from "./styles";
import { Title } from "./ui";
import { pad } from "./useCountdown";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Paper sticky note copied from the poster ("No AI. No Internet. Just your ideas."). */
function StickyNote({ className = "" }: { className?: string }) {
  return (
    <motion.div
      aria-hidden
      initial={{ rotate: 0, opacity: 0, scale: 0.85 }}
      whileInView={{ rotate: -7, opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ type: "spring", stiffness: 140, damping: 12, delay: 0.25 }}
      className={`relative bg-[#FFC72C] px-4 py-3 font-['Caveat',cursive] text-xl leading-tight text-[#000000] shadow-[0_14px_30px_rgba(0,0,0,.55)] ${className}`}
    >
      {/* tape */}
      <span className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2 bg-[#FFFFFF]/50" />
      No AI.
      <br />
      No Internet.
      <br />
      <span className="underline decoration-[#000000] decoration-2 underline-offset-4">
        Just your ideas.
      </span>
    </motion.div>
  );
}

function Rules() {
  return (
    <div>
      <div className="flex items-start justify-between gap-6">
        <Title tag="Play fair" white="The" gold="rules." />
        <StickyNote className="mt-6 hidden shrink-0 sm:block" />
      </div>

      <ol className="mt-10 border-t border-[#FFFFFF]/10">
        {RULES.map((r, i) => (
          <motion.li
            key={r.text}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, delay: i * 0.04, ease: EASE }}
            className={`group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 border-b border-[#FFFFFF]/10 py-3.5 text-[0.95rem] leading-snug ${
              r.ban
                ? "border-l-2 border-l-[#FFC72C] bg-[#FFC72C]/[.06] pl-3 text-[#FFC72C]"
                : "text-[#FFFFFF]/80"
            }`}
          >
            {/* gold tick slides in on hover */}
            {!r.ban && (
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-[#D9A43B] transition-transform duration-300 group-hover:scale-y-100 motion-reduce:transition-none"
              />
            )}
            <span
              className={`text-[0.7rem] font-bold ${r.ban ? "text-[#FFC72C]" : GOLD} ${MONO} ${r.ban ? "" : "pl-2"}`}
            >
              {/* role="img": lucide 0.462 renders a bare <svg>, which needs a role for aria-label to be announced */}
              {r.ban ? (
                <Ban role="img" aria-label="Not allowed" className="h-4 w-4" />
              ) : (
                pad(i + 1)
              )}
            </span>
            <span
              className={
                r.ban
                  ? "font-medium"
                  : "transition-colors group-hover:text-[#FFFFFF]"
              }
            >
              {r.text}
            </span>
            {r.ban && (
              <span
                className={`hidden rounded-full border border-[#FFC72C]/50 px-2.5 py-1 text-[0.55rem] sm:inline ${MONO}`}
              >
                Disqualified
              </span>
            )}
          </motion.li>
        ))}
      </ol>

      {/* mobile: note sits under the list */}
      <StickyNote className="mx-auto mt-10 w-fit sm:hidden" />
    </div>
  );
}

/** Gold shades used for the criteria, so each row matches its slice of the split bar. */
const SHADES = [
  "#FFC72C",
  "#D9A43B",
  "#B8862A",
  "#8A6418",
  "#E0B54A",
  "#A97A22",
];

const STEP_MS = 1800; // auto tour: time spent on each criterion

function Judging() {
  const [hover, setHover] = useState<number | null>(null);
  const [auto, setAuto] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotionConfig();
  const total = CRITERIA.reduce((sum, c) => sum + c.weight, 0);

  // auto tour: steps through the criteria while on screen; hovering takes over and pauses it
  const touring = inView && hover === null && !reduced;
  useEffect(() => {
    if (!touring) return;
    const id = window.setInterval(() => setAuto((a) => (a + 1) % CRITERIA.length), STEP_MS);
    return () => window.clearInterval(id);
  }, [touring]);

  const active = hover ?? (reduced ? null : auto);
  const setActive = setHover;

  return (
    <div ref={ref}>
      <Title tag="How you're scored" white="Judging" gold={`${total}%.`} />

      {/* score meter: the whole 100% as one bar, each slice a criterion.
          Auto-tours through the slices while on screen; hover a slice or a row to take over. */}
      <div className="mt-10" onMouseLeave={() => setActive(null)}>
        <div
          className={`mb-3 flex h-5 items-baseline justify-between gap-4 text-[0.65rem] ${MONO}`}
          aria-hidden
        >
          <span className="truncate text-[#FFFFFF]">
            {active === null ? (
              <span className="text-[#A3A3A3]">
                {CRITERIA.length} criteria · hover to explore
              </span>
            ) : (
              <>
                <span className="text-[#D9A43B]">{pad(active + 1)}</span>{" "}
                {CRITERIA[active].label}
              </>
            )}
          </span>
          <span className="shrink-0 text-[#FFC72C]">
            {active === null
              ? `${total} / ${total}`
              : `${CRITERIA[active].weight} / ${total}`}{" "}
            pts
          </span>
        </div>

        <div className="flex h-14 items-end gap-1" role="presentation">
          {CRITERIA.map((c, i) => {
            const on = active === i;
            return (
              <motion.span
                key={c.label}
                onMouseEnter={() => setActive(i)}
                className={`relative flex origin-bottom items-start justify-start overflow-hidden px-2 pt-1.5 transition-[height,opacity] duration-300 ease-out ${
                  on ? "h-14" : "h-9"
                }`}
                style={{
                  width: `${(c.weight / total) * 100}%`,
                  backgroundColor: SHADES[i % SHADES.length],
                  opacity: active === null || on ? 1 : 0.35,
                }}
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 1 }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: EASE }}
              >
                <span
                  className={`text-[0.6rem] font-bold text-[#000000] ${MONO}`}
                >
                  {c.weight}
                </span>
              </motion.span>
            );
          })}
        </div>

        {/* ruler: a tick every 10 points */}
        <div className="relative mt-2 h-4" aria-hidden>
          {Array.from({ length: 11 }, (_, t) => (
            <span
              key={t}
              className="absolute top-0 flex -translate-x-1/2 flex-col items-center first:translate-x-0 last:-translate-x-full"
              style={{ left: `${t * 10}%` }}
            >
              <span
                className={`w-px bg-[#FFFFFF]/25 ${t % 5 === 0 ? "h-2" : "h-1"}`}
              />
              {t % 5 === 0 && (
                <span
                  className={`mt-0.5 text-[0.55rem] text-[#A3A3A3] ${MONO}`}
                >
                  {t * 10}
                </span>
              )}
            </span>
          ))}
        </div>
      </div>

      <ul className="mt-8 border-t border-[#FFFFFF]/10">
        {CRITERIA.map((c, i) => (
          <li
            key={c.label}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            className={`relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 border-b border-[#FFFFFF]/10 px-2 py-3.5 transition-colors duration-300 ${
              active === i ? "bg-[#D9A43B]/10" : ""
            }`}
          >
            {/* auto-tour timer: a gold line filling under the current row */}
            {touring && active === i && (
              <motion.span
                key={auto}
                aria-hidden
                className="absolute bottom-[-1px] left-0 h-px bg-[#FFC72C]"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: STEP_MS / 1000, ease: "linear" }}
              />
            )}
            <span className="flex items-center gap-2">
              <span
                aria-hidden
                className="h-2.5 w-2.5"
                style={{ backgroundColor: SHADES[i % SHADES.length] }}
              />
              <span
                className={`text-[0.7rem] font-bold text-[#A3A3A3] ${MONO}`}
              >
                {pad(i + 1)}
              </span>
            </span>
            <span className="text-[0.95rem] leading-snug text-[#FFFFFF]/85">
              {c.label}
            </span>
            <b
              className={`${DISPLAY} origin-right pr-[0.1em] text-2xl leading-none tabular-nums transition duration-300 ${
                active === i ? "scale-125 text-[#FFC72C]" : GOLD
              }`}
            >
              {c.weight}%
            </b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Rules (left) + Judging criteria (right) on a slightly lighter band. */
export default function RulesJudging() {
  return (
    <section
      id="rules"
      className="relative scroll-mt-20 py-24 md:py-32"
    >
      <div className="mx-auto grid max-w-[84rem] gap-20 px-6 sm:px-10 lg:grid-cols-2 lg:gap-24 lg:px-16 xl:px-20">
        <Rules />
        <Judging />
      </div>
    </section>
  );
}
