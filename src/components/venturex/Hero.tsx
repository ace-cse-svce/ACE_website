import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { EVENT, MARQUEE_BOTTOM, MARQUEE_TOP } from "./data";
import { BTN_GHOST, BTN_GOLD, DISPLAY, GOLD, MONO } from "./styles";
import { Marquee, Rays } from "./ui";
import LeaderFrame from "./LeaderFrame";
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
    return <p className={`border border-[#D9A43B]/40 py-4 text-center text-sm text-[#FFC72C] ${MONO}`}>● Live now</p>;
  }

  return (
    <div className="grid grid-cols-4 divide-x divide-[#D9A43B]/25 border border-[#D9A43B]/25" aria-label="Time left until the event">
      {cells.map(([label, value]) => (
        <div key={label} className="px-2 py-3 text-center">
          <b className={`${DISPLAY} block text-3xl leading-none tabular-nums text-[#FFC72C] sm:text-4xl`}>{pad(value)}</b>
          <span className={`text-[0.6rem] text-[#A3A3A3] ${MONO}`}>{label}</span>
        </div>
      ))}
    </div>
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

        <div className="relative mx-auto grid max-w-[100rem] gap-12 px-5 lg:px-10 pb-16 pt-10 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:gap-10 lg:py-6">
          {/* ---------- LEFT: giant type ---------- */}
          <div>
            <motion.div {...fadeUp(0)}>
              <img
                src="/ace_logo.png"
                alt="ACE – Association of Computer Engineers, Dept. of CSE, SVCE"
                width={80}
                height={80}
                className="h-16 w-16 object-contain lg:h-[clamp(3rem,9svh,6rem)] lg:w-[clamp(3rem,9svh,6rem)]"
              />
            </motion.div>

            <h1 className={`${DISPLAY} mt-6 leading-[0.95] lg:mt-3`}>
              <MaskLine i={0} ready={ready} className="text-[clamp(4.5rem,14vw,11rem)] lg:text-[clamp(4.5rem,min(11vw,20svh),14rem)]">
                Venture<span className={GOLD}>X</span>
              </MaskLine>
              <MaskLine i={1} ready={ready} className="text-[clamp(1.9rem,5vw,3.6rem)] text-[#FFFFFF]/90 lg:text-[clamp(1.6rem,min(4.5vw,6.5svh),4.2rem)]">
                Think. Strategize.
              </MaskLine>
              <MaskLine i={2} ready={ready} className={`text-[clamp(1.9rem,5vw,3.6rem)] lg:text-[clamp(1.6rem,min(4.5vw,6.5svh),4.2rem)] ${GOLD}`}>
                Innovate. Pitch.
              </MaskLine>
            </h1>

            <motion.div {...fadeUp(0.55)}>
              <p className="mt-8 max-w-xl text-[#A3A3A3] lg:mt-4 xl:max-w-2xl xl:text-lg">
                An unexpected <span className="text-[#FFFFFF]">problem</span>. An innovative{" "}
                <span className="text-[#FFFFFF]">solution</span>. A winning <span className="text-[#FFFFFF]">pitch</span>. Teams of{" "}
                {EVENT.teamSize} turn a surprise business problem into a startup and pitch it to the judges, with no AI and no internet.
              </p>

              {/* meta cells */}
              <dl className="mt-8 grid grid-cols-3 border border-[#D9A43B]/25 lg:mt-4">
                {[
                  ["Date", EVENT.dateLabel],
                  ["Time", EVENT.timeLabel],
                  ["Venue", EVENT.venue],
                ].map(([k, v], i) => (
                  <div key={k} className={`p-3 sm:p-4 ${i ? "border-l border-[#D9A43B]/25" : ""}`}>
                    <dt className={`text-[0.6rem] text-[#D9A43B] ${MONO}`}>{k}</dt>
                    <dd className="mt-1 text-[0.8rem] leading-snug sm:text-sm xl:text-base">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 flex flex-wrap gap-3 lg:mt-4">
                <a href="#register" className={BTN_GOLD}>
                  Register your team <ArrowRight className="h-4 w-4" />
                </a>
                <a href="#challenge" className={BTN_GHOST}>
                  How it works <ArrowDownRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          </div>

          {/* ---------- RIGHT: leader frame + countdown ---------- */}
          <div className="mx-auto w-full max-w-md self-center lg:mr-0 lg:max-w-none lg:justify-self-end lg:w-[min(34rem,calc((100svh-19rem)*0.8+1rem))]">
            <LeaderFrame ready={ready} />
            <motion.div
              className="mt-6 lg:mt-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: ready ? 1 : 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
            >
              <Countdown />
            </motion.div>
          </div>
        </div>
      </header>

      {/* ---------- double marquee ---------- */}
      <div className="relative z-10 -my-2 overflow-hidden py-6" aria-hidden>
        <Marquee items={MARQUEE_TOP} className="-mx-[5%] w-[110%] -rotate-[1.5deg] bg-[#D9A43B] py-2 text-[#000000]" />
        <Marquee items={MARQUEE_BOTTOM} reverse className="-mx-[5%] mt-1 w-[110%] rotate-[1deg] border-y border-[#D9A43B]/40 bg-[#000000] py-2 text-[#FFFFFF]" />
      </div>
    </>
  );
}
