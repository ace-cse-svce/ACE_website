import { motion } from "framer-motion";
import { Ban } from "lucide-react";
import { CRITERIA, RULES } from "./data";
import { DISPLAY, GOLD, MONO } from "./styles";
import { Reveal, Title } from "./ui";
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
      className={`relative bg-[#FFC72C] px-5 py-4 font-['Caveat',cursive] text-2xl leading-tight text-[#000000] shadow-[0_14px_30px_rgba(0,0,0,.55)] ${className}`}
    >
      {/* tape */}
      <span className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2 bg-[#FFFFFF]/50" />
      No AI.
      <br />
      No Internet.
      <br />
      <span className="underline decoration-[#000000] decoration-2 underline-offset-4">Just your ideas.</span>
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

      <ol className="mt-10">
        {RULES.map((r, i) => (
          <motion.li
            key={r.text}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, delay: i * 0.04, ease: EASE }}
            className={`flex gap-5 border-b border-dashed border-[#D9A43B]/20 py-4 ${r.ban ? "text-[#FFC72C]" : ""}`}
          >
            <span className={`w-6 shrink-0 pt-0.5 text-xs ${r.ban ? "text-[#FFC72C]" : GOLD} ${MONO}`}>
              {/* role="img": lucide 0.462 renders a bare <svg>, which needs a role for aria-label to be announced */}
              {r.ban ? <Ban role="img" aria-label="Not allowed" className="h-4 w-4" /> : pad(i + 1)}
            </span>
            <span>{r.text}</span>
          </motion.li>
        ))}
      </ol>

      {/* mobile: note sits under the list */}
      <StickyNote className="mx-auto mt-10 w-fit sm:hidden" />
    </div>
  );
}

function Judging() {
  const max = Math.max(...CRITERIA.map((c) => c.weight));
  const total = CRITERIA.reduce((sum, c) => sum + c.weight, 0);

  return (
    <div>
      <Title tag="How you're scored" white="Judging" gold={`${total}%.`} />
      <ul className="mt-10">
        {CRITERIA.map((c, i) => (
          <li key={c.label} className="border-b border-[#D9A43B]/15 py-4">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <span>{c.label}</span>
              <b className={`${DISPLAY} text-3xl leading-none ${GOLD}`}>{c.weight}%</b>
            </div>
            {/* bar: scaleX (a transform) so reduced motion shows it full instantly */}
            <div className="h-1 bg-white/[.06]" role="presentation">
              <motion.div
                className="h-full origin-left bg-gradient-to-r from-[#8A6418] to-[#FFC72C]"
                style={{ width: `${(c.weight / max) * 100}%` }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 1.1, delay: i * 0.08, ease: "easeOut" }}
              />
            </div>
          </li>
        ))}
      </ul>
      <Reveal>
        <p className={`mt-6 text-[0.65rem] text-[#A3A3A3] ${MONO}`}>Bars are relative to the highest weight ({max}%)</p>
      </Reveal>
    </div>
  );
}

/** Rules (left) + Judging criteria (right) on a slightly lighter band. */
export default function RulesJudging() {
  return (
    <section id="rules" className="relative scroll-mt-20 border-y border-[#D9A43B]/15 bg-[#0A0A0A] py-24 md:py-32">
      <div className="mx-auto grid max-w-[100rem] gap-20 px-5 lg:px-10 lg:grid-cols-2 lg:gap-16">
        <Rules />
        <Judging />
      </div>
    </section>
  );
}
