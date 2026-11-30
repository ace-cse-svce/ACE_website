import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotionConfig } from "framer-motion";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { EVENT, MARQUEE_BOTTOM, MARQUEE_TOP } from "./data";
import { BTN_GHOST, BTN_GOLD, DISPLAY, GOLD, MONO } from "./styles";
import { Marquee, Rays } from "./ui";
import LeaderFrame from "./LeaderFrame";
import { pad, useCountdown } from "./useCountdown";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Dash long enough to cover the longest glyph outline at font-size 100 (viewBox units). */
const DASH = 900;
const PAD = 8;

/**
 * VENTUREX wordmark drawn with an SVG stroke: stroke-dashoffset runs DASH → 0 so each letter's
 * outline traces itself, then the fill fades in. The viewBox is measured from the real text box
 * (after the web font loads), and the SVG is sized in `em`, so it follows the wrapper's font-size.
 * Reduced motion / "Pause motion": shown filled straight away (dashoffset is not a transform,
 * so Framer's reducedMotion would not skip it on its own).
 */
function StrokeWordmark({ ready, className }: { ready: boolean; className: string }) {
  const reduced = useReducedMotionConfig();
  const textRef = useRef<SVGTextElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  useEffect(() => {
    let alive = true;
    const measure = () => {
      const b = textRef.current?.getBBox();
      if (alive && b && b.width) setBox({ x: b.x, y: b.y, w: b.width, h: b.height });
    };
    measure();
    document.fonts?.ready.then(measure);
    return () => {
      alive = false;
    };
  }, []);

  // CSS keyframes (Framer does not drive stroke-dashoffset on <tspan>): outline draws for ~65%, then the fill fades in
  const draw = (delay: number): CSSProperties =>
    reduced
      ? {}
      : ready
        ? { animation: `vx-draw 3.2s cubic-bezier(.65,0,.35,1) ${delay}s both` }
        : { strokeDashoffset: DASH, fillOpacity: 0 };

  const vb = box ? `${box.x} ${box.y - PAD} ${box.w + PAD} ${box.h + PAD * 2}` : "0 -80 620 100";
  const heightEm = box ? (box.h + PAD * 2) / 100 : 1;

  return (
    <span className={`block ${className}`}>
      <style>{`@keyframes vx-draw{0%{stroke-dashoffset:${DASH};fill-opacity:0}65%{stroke-dashoffset:0;fill-opacity:0}100%{stroke-dashoffset:0;fill-opacity:1}}`}</style>
      <span className="sr-only">VentureX</span>
      <svg aria-hidden viewBox={vb} className="mx-auto block overflow-visible lg:mx-0" style={{ height: `${heightEm}em`, width: "auto" }}>
        <text ref={textRef} x="0" y="0" fontSize="100" strokeWidth="1.6" strokeLinejoin="round" className={DISPLAY}>
          <tspan fill="#FFFFFF" stroke="#FFFFFF" strokeDasharray={DASH} style={draw(0)}>
            VENTURE
          </tspan>
          <tspan fill="#D9A43B" stroke="#D9A43B" strokeDasharray={DASH} style={draw(0.3)}>
            X
          </tspan>
        </text>
      </svg>
    </span>
  );
}

/** One headline line that slides up from behind a mask once the page is ready. */
function MaskLine({ children, i, ready, className = "" }: { children: ReactNode; i: number; ready: boolean; className?: string }) {
  return (
    <span className="-mx-[0.2em] -mb-[0.06em] block overflow-hidden px-[0.2em] pb-[0.06em]">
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

        {/* ACE logo: top-left corner, in the strip beside the site navbar */}
        <motion.img
          {...fadeUp(0)}
          src="/ace_logo.png"
          alt="ACE – Association of Computer Engineers, Dept. of CSE, SVCE"
          width={80}
          height={80}
          className="absolute inset-x-0 top-[10px] z-10 mx-auto h-16 w-16 object-contain sm:h-20 sm:w-20 lg:left-8 lg:right-auto lg:mx-0"
        />

        <div className="relative mx-auto grid max-w-[100rem] gap-12 px-5 lg:px-10 pb-16 pt-10 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[auto_auto] lg:items-center lg:justify-center lg:gap-20 lg:py-4">
          {/* ---------- LEFT: giant type (centred on phones, left-aligned on desktop) ---------- */}
          <div className="text-center lg:text-left">
            <h1 className={`${DISPLAY} leading-[0.95]`}>
              <StrokeWordmark ready={ready} className="text-[clamp(2.6rem,12.5vw,7rem)] lg:text-[clamp(3.5rem,min(8vw,17svh),9.5rem)]" />
              <MaskLine i={1} ready={ready} className="text-[clamp(1.3rem,5.6vw,2.6rem)] text-[#FFFFFF]/90 lg:text-[clamp(1.4rem,min(3.4vw,5.5svh),3.4rem)]">
                Think. Strategize.
              </MaskLine>
              <MaskLine i={2} ready={ready} className={`text-[clamp(1.3rem,5.6vw,2.6rem)] lg:text-[clamp(1.4rem,min(3.4vw,5.5svh),3.4rem)] ${GOLD}`}>
                Innovate. Pitch.
              </MaskLine>
            </h1>

            <motion.div {...fadeUp(0.55)}>
              <p className="mx-auto mt-8 max-w-xl text-[#A3A3A3] lg:mx-0 lg:mt-[3svh] xl:max-w-2xl xl:text-lg">
                An unexpected <span className="text-[#FFFFFF]">problem</span>. An innovative{" "}
                <span className="text-[#FFFFFF]">solution</span>. A winning <span className="text-[#FFFFFF]">pitch</span>. Teams of{" "}
                {EVENT.teamSize} turn a surprise business problem into a startup and pitch it to the judges, with no AI and no internet.
              </p>

              {/* meta cells */}
              <dl className="mt-8 grid grid-cols-3 border border-[#D9A43B]/25 lg:mt-[3svh]">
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

              <div className="mt-8 flex flex-wrap justify-center gap-3 lg:mt-[3svh] lg:justify-start">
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
