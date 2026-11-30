import { useRef } from "react";
import { useInView } from "framer-motion";
import { Lock, User } from "lucide-react";
import { STATS } from "./data";
import { DISPLAY, MONO } from "./styles";
import { Brackets, Reveal, Title } from "./ui";
import { pad } from "./useCountdown";

const DIM = "text-[#D9A43B]/35 transition duration-300 group-hover:text-[#FFC72C] group-data-[on]:text-[#FFC72C]";

/** Small picture of each stat, top-right of its card (same order as STATS). */
const VISUALS = [
  // 2 members: a linked pair
  <div key="pair" className={`flex items-center gap-1 ${DIM}`}>
    <User className="h-8 w-8" strokeWidth={1.5} />
    <span className="h-px w-6 bg-current" />
    <User className="h-8 w-8" strokeWidth={1.5} />
  </div>,
  // 25 teams: a 5×5 grid of slots that light up on hover
  <div key="slots" className="grid grid-cols-5 gap-1.5">
    {Array.from({ length: 25 }, (_, k) => (
      <span
        key={k}
        className="h-2 w-2 rounded-full bg-[#D9A43B]/25 transition duration-300 group-hover:bg-[#FFC72C] group-data-[on]:bg-[#FFC72C]"
        style={{ transitionDelay: `${k * 15}ms` }}
      />
    ))}
  </div>,
  // 3 hours: a timeline that fills on hover
  <div key="hours" className={`w-28 ${DIM}`}>
    <div className="flex gap-1">
      {[0, 1, 2].map((k) => (
        <span key={k} className="relative h-2 flex-1 overflow-hidden bg-[#D9A43B]/20">
          <span
            className="absolute inset-0 origin-left scale-x-0 bg-[#FFC72C] transition-transform duration-300 group-hover:scale-x-100 group-data-[on]:scale-x-100"
            style={{ transitionDelay: `${k * 150}ms` }}
          />
        </span>
      ))}
    </div>
    <div className={`mt-1.5 flex justify-between text-[0.55rem] ${MONO}`}>
      <span>0h</span>
      <span>3h</span>
    </div>
  </div>,
  // 1 surprise problem: a sealed box
  <div key="sealed" className={`grid h-12 w-12 place-items-center border border-dashed border-current ${DIM}`}>
    <Lock className="h-5 w-5 transition duration-300 group-hover:-rotate-12 group-data-[on]:-rotate-12" strokeWidth={1.5} />
  </div>,
];

/**
 * Phones have no hover, so a card switches itself "on" (data-on) once it slides into the upper part of the screen:
 * every hover effect fires plus a gold border glow. It stays on while it sits in the stack.
 */
function StatCard({ i, n, title, text }: { i: number; n: string; title: string; text: string }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -35% 0px" });
  const on = inView && typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches;

  return (
    <Reveal delay={i * 0.05} className="max-sm:sticky" style={{ top: `calc(6rem + ${i * 2.6}rem)` }}>
      <article
        ref={ref}
        data-on={on || undefined}
        className="group relative flex h-56 flex-col justify-between border border-[#D9A43B]/15 bg-gradient-to-b from-[#0A0A0A] to-[#000000] p-6 transition duration-500 hover:border-[#D9A43B]/50 max-sm:shadow-[0_-16px_40px_rgba(0,0,0,.85)] data-[on]:border-[#FFC72C]/70 data-[on]:shadow-[0_-16px_40px_rgba(0,0,0,.85),0_0_36px_rgba(255,199,44,.25)] sm:h-64"
      >
        <Brackets className="opacity-0 transition duration-300 group-hover:opacity-100 group-data-[on]:opacity-100" />
        <div className="flex items-start justify-between">
          <span className={`text-[0.65rem] text-[#D9A43B] ${MONO}`}>←{pad(i + 1)}</span>
          <div aria-hidden>{VISUALS[i]}</div>
        </div>
        <div>
          <div className={`${DISPLAY} text-7xl leading-none text-[#FFFFFF] transition duration-300 group-hover:text-[#FFC72C] group-data-[on]:text-[#FFC72C] group-data-[on]:drop-shadow-[0_0_18px_rgba(255,199,44,.55)]`}>{n}</div>
          <h3 className={`mt-3 text-xs text-[#FFFFFF] ${MONO}`}>{title}</h3>
          <p className="mt-1 text-sm text-[#A3A3A3]">{text}</p>
        </div>
      </article>
    </Reveal>
  );
}

/** "The challenge": intro + 4 numbered stat cards (busybox ←01 cards with brackets). */
export default function Challenge() {
  return (
    <section id="challenge" className="scroll-mt-20 py-24 md:py-32">
      <div className="mx-auto max-w-[100rem] px-5 lg:px-10">
        <div className="grid items-end gap-8 lg:grid-cols-2">
          <Title tag="The challenge" white="Not just" gold="an idea." />
          <Reveal>
            <p className="max-w-lg text-lg text-[#A3A3A3] lg:ml-auto">
              You get a real-world business problem you haven't seen before. Break it down, find who it hurts, build a business model
              and pitch it like you're asking investors for money. You have to show how the idea would actually{" "}
              <span className="text-[#FFFFFF]">work as a business</span>.
            </p>
          </Reveal>
        </div>

        {/* phones: each card sticks a little lower than the last, so they slide up and stack like a deck */}
        <div className="mt-16 grid gap-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <StatCard key={s.title} i={i} {...s} />
          ))}
        </div>
      </div>
    </section>
  );
}
