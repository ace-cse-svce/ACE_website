import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import poster from "@/assets/venturex/venturex-poster.jpg";
import { EVENT, MARQUEE_BOTTOM, MARQUEE_TOP } from "./data";
import { BTN_GHOST, BTN_GOLD, DISPLAY, GOLD, MONO } from "./styles";
import { Brackets, Marquee, Rays } from "./ui";
import { pad, useCountdown } from "./useCountdown";

const EASE = [0.22, 1, 0.36, 1] as const;

/** One headline line that slides up from behind a mask once the page is ready. */
function MaskLine({ children, i, ready, className = "" }: { children: ReactNode; i: number; ready: boolean; className?: string }) {
  return (
    <span className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
      <motion.span
        className={`block ${className}`}
        initial={{ y: "110%" }}
        animate={{ y: ready ? "0%" : "110%" }}
        transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function Countdown() {
  const t = useCountdown(EVENT.startsAt);
  const cells = [
    ["Days", t.days],
    ["Hrs", t.hours],
    ["Min", t.mins],
    ["Sec", t.secs],
  ] as const;

  if (t.done) {
    return <p className={`border border-[#D9A43B]/40 py-4 text-center text-sm text-[#F2C66D] ${MONO}`}>● Live now</p>;
  }

  return (
    <div className="grid grid-cols-4 divide-x divide-[#D9A43B]/25 border border-[#D9A43B]/25" aria-label="Time left until the event">
      {cells.map(([label, value]) => (
        <div key={label} className="px-2 py-3 text-center">
          <b className={`${DISPLAY} block text-3xl leading-none tabular-nums text-[#F2C66D] sm:text-4xl`}>{pad(value)}</b>
          <span className={`text-[0.6rem] text-[#B9AE9C] ${MONO}`}>{label}</span>
        </div>
      ))}
    </div>
  );
}

/** FIG. 01 poster: black & white by default, colour wipes up on hover / tap. */
function PosterFigure({ ready }: { ready: boolean }) {
  // hover previews colour on mouse devices; click / tap / Enter pins it
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const colour = hovered || pinned;

  return (
    <motion.figure
      initial={{ opacity: 0, y: 30 }}
      animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ delay: 0.35, duration: 0.9, ease: EASE }}
      className="mx-auto w-full max-w-md self-center"
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={() => setPinned((p) => !p)}
        aria-pressed={pinned}
        aria-label={pinned ? "Unpin colour poster" : "Pin poster in colour"}
        className="relative block w-full cursor-pointer p-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D9A43B]"
      >
        <Brackets size={18} />
        <span className="relative block overflow-hidden">
          <img src={poster} alt="VentureX event poster" className="block w-full grayscale" />
          <motion.img
            src={poster}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: colour ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
          />
          {/* scan line */}
          <motion.span
            aria-hidden
            className="absolute inset-x-0 h-px bg-[#F2C66D] shadow-[0_0_14px_#F2C66D]"
            initial={{ top: "100%", opacity: 0 }}
            animate={{ top: colour ? "0%" : "100%", opacity: colour ? [1, 1, 0] : 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          />
        </span>
      </button>

      <figcaption className={`mt-3 flex justify-between text-[0.62rem] text-[#B9AE9C] ${MONO}`}>
        <span>Fig. 01 — {colour ? "Colour" : "B&W"}</span>
        <span className="text-[#D9A43B]">{pinned ? "Pinned · tap to unpin" : "Hover · tap to pin"}</span>
      </figcaption>

      <div className="mt-6">
        <Countdown />
      </div>
    </motion.figure>
  );
}

export default function Hero({ ready }: { ready: boolean }) {
  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    transition: { delay, duration: 0.7, ease: EASE },
  });

  return (
    <>
      <header
        id="top"
        className="relative scroll-mt-20 overflow-hidden border-b border-[#D9A43B]/15 bg-[radial-gradient(ellipse_at_72%_40%,rgba(217,164,59,.18),transparent_55%)] pt-20"
      >
        <Rays className="opacity-60" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-10 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.25fr_.75fr] lg:items-center lg:pt-12">
          {/* ---------- LEFT: giant type ---------- */}
          <div>
            <motion.p {...fadeUp(0)} className={`flex flex-wrap items-center gap-2 text-[0.68rem] text-[#B9AE9C] ${MONO}`}>
              <span className="h-2 w-2 bg-[#D9A43B]" /> ACE · Dept. of CSE · SVCE presents
            </motion.p>

            <h1 className={`${DISPLAY} mt-6 leading-[0.95]`}>
              <MaskLine i={0} ready={ready} className="text-[clamp(4.5rem,14vw,11rem)]">
                Venture<span className={GOLD}>X</span>
              </MaskLine>
              <MaskLine i={1} ready={ready} className="text-[clamp(1.9rem,5vw,3.6rem)] text-[#F4EBDD]/90">
                Think. Strategize.
              </MaskLine>
              <MaskLine i={2} ready={ready} className={`text-[clamp(1.9rem,5vw,3.6rem)] ${GOLD}`}>
                Innovate. Pitch.
              </MaskLine>
            </h1>

            <motion.div {...fadeUp(0.55)}>
              <p className="mt-8 max-w-xl text-[#B9AE9C]">
                An unexpected <span className="text-[#F4EBDD]">problem</span>. An innovative{" "}
                <span className="text-[#F4EBDD]">solution</span>. A winning <span className="text-[#F4EBDD]">pitch</span>. Teams of{" "}
                {EVENT.teamSize} turn a surprise business problem into a startup and pitch it to the judges, with no AI and no internet.
              </p>

              {/* meta cells */}
              <dl className="mt-8 grid grid-cols-3 border border-[#D9A43B]/25">
                {[
                  ["Date", EVENT.dateLabel],
                  ["Time", EVENT.timeLabel],
                  ["Venue", EVENT.venue],
                ].map(([k, v], i) => (
                  <div key={k} className={`p-3 sm:p-4 ${i ? "border-l border-[#D9A43B]/25" : ""}`}>
                    <dt className={`text-[0.6rem] text-[#D9A43B] ${MONO}`}>{k}</dt>
                    <dd className="mt-1 text-[0.8rem] leading-snug sm:text-sm">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#register" className={BTN_GOLD}>
                  Register your team <ArrowRight className="h-4 w-4" />
                </a>
                <a href="#challenge" className={BTN_GHOST}>
                  How it works <ArrowDownRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          </div>

          {/* ---------- RIGHT: poster + countdown ---------- */}
          <PosterFigure ready={ready} />
        </div>
      </header>

      {/* ---------- double marquee ---------- */}
      <div className="relative z-10 -my-2 overflow-hidden py-6" aria-hidden>
        <Marquee items={MARQUEE_TOP} className="-mx-[5%] w-[110%] -rotate-[1.5deg] bg-[#D9A43B] py-2 text-[#0B0905]" />
        <Marquee items={MARQUEE_BOTTOM} reverse className="-mx-[5%] mt-1 w-[110%] rotate-[1deg] border-y border-[#D9A43B]/40 bg-[#0B0905] py-2 text-[#F4EBDD]" />
      </div>
    </>
  );
}
