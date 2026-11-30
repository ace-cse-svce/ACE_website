import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Quote } from "lucide-react";
import { LEADERS, type Leader } from "./data";
import { BTN_GHOST, DISPLAY, MONO } from "./styles";
import { Reveal, Title } from "./ui";
import { pad } from "./useCountdown";

const MOBILE_VISIBLE = 3;

/** "Dr. A.P.J. Abdul Kalam" → "AK", "Steve Jobs" → "SJ" */
function initialsOf(name: string) {
  const parts = name
    .replace(/^Dr\.?\s*/i, "")
    .split(/[\s.]+/)
    .filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/** Square portrait: initials by default; photo (B&W → colour on card hover) when a URL is set and loads. */
function Portrait({ leader }: { leader: Leader }) {
  const [failed, setFailed] = useState(false);
  const showPhoto = !!leader.photo && !failed;

  return (
    <div className="relative grid aspect-square w-24 place-items-center overflow-hidden border border-[#D9A43B]/50 bg-[radial-gradient(circle,#2A2010,#120D05)]">
      <span aria-hidden className={`${DISPLAY} text-3xl text-[#D9A43B]`}>
        {initialsOf(leader.name)}
      </span>
      {showPhoto && (
        <img
          src={leader.photo}
          alt={`Portrait of ${leader.name}`}
          width={96}
          height={96}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover grayscale transition duration-500 group-hover:grayscale-0 motion-reduce:transition-none"
        />
      )}
    </div>
  );
}

/** Card with a hard offset shadow that grows on hover (miguelrecio "kind words"). */
function LeaderCard({ leader, i }: { leader: Leader; i: number }) {
  return (
    <figure className="group relative flex h-full flex-col border border-[#D9A43B]/30 bg-[#0B0905] p-6 shadow-[6px_6px_0_rgba(217,164,59,.25)] transition duration-300 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[12px_12px_0_#D9A43B] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0">
      <div className="flex items-center justify-between">
        <span className={`text-[0.62rem] text-[#B9AE9C] ${MONO}`}>Fig. {pad(i + 2)}</span>
        <Quote aria-hidden className="h-5 w-5 text-[#D9A43B]/40 transition group-hover:text-[#D9A43B]" />
      </div>

      <div className="mt-5">
        <Portrait leader={leader} />
      </div>

      <blockquote className="mt-6 flex-1 text-lg leading-relaxed">
        <p>“{leader.quote}”</p>
      </blockquote>

      <figcaption className="mt-6 border-t border-[#D9A43B]/20 pt-4">
        <cite className={`${DISPLAY} block text-xl not-italic`}>{leader.name}</cite>
        <span className={`mt-0.5 block text-[0.62rem] text-[#D9A43B] ${MONO}`}>{leader.role}</span>
      </figcaption>
    </figure>
  );
}

export default function Leaders() {
  const [expanded, setExpanded] = useState(false);
  const hiddenCount = Math.max(0, LEADERS.length - MOBILE_VISIBLE);

  return (
    <section id="leaders" className="scroll-mt-20 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <div className="grid items-end gap-6 lg:grid-cols-2">
          <Title tag="Words from the builders" white="Kind" gold="words." />
          <Reveal>
            <p className="max-w-md text-[#B9AE9C] lg:ml-auto lg:text-right">
              Every big company started as one problem that someone refused to ignore.
            </p>
          </Reveal>
        </div>

        <div id="leaders-grid" className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {LEADERS.map((l, i) => {
            // phones show the first 3 until "Show all" is pressed; tablets and up always show all
            const mobileHidden = !expanded && i >= MOBILE_VISIBLE;
            return (
              <motion.div
                key={l.name}
                className={mobileHidden ? "hidden sm:block" : ""}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <LeaderCard leader={l} i={i} />
              </motion.div>
            );
          })}
        </div>

        {hiddenCount > 0 && (
          <div className="mt-10 flex justify-center sm:hidden">
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              aria-expanded={expanded}
              aria-controls="leaders-grid"
              className={BTN_GHOST}
            >
              {expanded ? "Show fewer" : `Show all quotes (${LEADERS.length})`}
              <ChevronDown aria-hidden className={`h-4 w-4 transition motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
