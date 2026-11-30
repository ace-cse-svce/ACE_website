import { useState } from "react";
import { motion } from "framer-motion";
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

function Judging() {
  const [active, setActive] = useState<number | null>(null);
  const total = CRITERIA.reduce((sum, c) => sum + c.weight, 0);

  return (
    <div>
      <Title tag="How you're scored" white="Judging" gold={`${total}%.`} />

      {/* the whole 100% split into one bar: each slice is a criterion */}
      <div className="mt-10 flex h-3 gap-0.5" role="presentation">
        {CRITERIA.map((c, i) => (
          <motion.span
            key={c.label}
            className="h-full origin-left transition-opacity duration-200"
            style={{
              width: `${(c.weight / total) * 100}%`,
              backgroundColor: SHADES[i % SHADES.length],
              opacity: active === null || active === i ? 1 : 0.25,
            }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 1 }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
          />
        ))}
      </div>
      <div
        className={`mt-2 flex justify-between text-[0.6rem] text-[#A3A3A3] ${MONO}`}
        aria-hidden
      >
        <span>0</span>
        <span>{total} points</span>
      </div>

      <ul className="mt-6 border-t border-[#FFFFFF]/10">
        {CRITERIA.map((c, i) => (
          <li
            key={c.label}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 border-b border-[#FFFFFF]/10 py-3.5 transition-colors hover:bg-[#FFFFFF]/[.03]"
          >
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
              className={`${DISPLAY} pr-[0.1em] text-2xl leading-none tabular-nums ${GOLD}`}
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
      className="relative scroll-mt-20 border-y border-[#D9A43B]/15 bg-[#0A0A0A] py-24 md:py-32"
    >
      <div className="mx-auto grid max-w-[84rem] gap-20 px-6 sm:px-10 lg:grid-cols-2 lg:gap-24 lg:px-16 xl:px-20">
        <Rules />
        <Judging />
      </div>
    </section>
  );
}
