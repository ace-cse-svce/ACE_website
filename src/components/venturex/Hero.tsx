import type { ReactNode } from "react";
import { motion, useReducedMotionConfig } from "framer-motion";
import { CalendarPlus, Clock, MapPin } from "lucide-react";
import { EVENT, MARQUEE_BOTTOM, MARQUEE_TOP } from "./data";
import { DISPLAY, GOLD, MONO } from "./styles";
import { Marquee, SwapButton } from "./ui";
import LeaderFrame from "./LeaderFrame";
import { pad, useCountdown } from "./useCountdown";

const EASE = [0.22, 1, 0.36, 1] as const;

const WORDMARK = [..."VENTURE"].map((c) => ({ c, gold: false })).concat({ c: "X", gold: true });

/**
 * VENTUREX wordmark: split-letter reveal. Each letter rises out of a mask with a slight tilt and blur,
 * staggered left → right; the gold X lands last. The mask has side padding so italic glyphs are not clipped.
 * Reduced motion: Framer skips the transforms; the blur (a filter) is dropped explicitly.
 */
function SplitWordmark({ ready, className }: { ready: boolean; className: string }) {
  const reduced = useReducedMotionConfig();
  const blur = (px: number) => (reduced ? {} : { filter: `blur(${px}px)` });
  const hidden = { y: "110%", rotate: 10, opacity: 0, ...blur(8) };
  const shown = { y: "0%", rotate: 0, opacity: 1, ...blur(0) };

  return (
    <span className="-mx-[0.2em] -mb-[0.06em] block overflow-hidden px-[0.2em] pb-[0.06em]">
      <span className="sr-only">VentureX</span>
      <span aria-hidden className={`block whitespace-nowrap ${className}`}>
        {WORDMARK.map((l, i) => (
          <motion.span
            key={i}
            className={`inline-block ${l.gold ? GOLD : ""}`}
            style={{ transformOrigin: "0% 100%" }}
            initial={hidden}
            animate={ready ? shown : hidden}
            transition={{ duration: 0.9, delay: 0.15 + i * 0.065, ease: [0.16, 1, 0.3, 1] }}
          >
            {l.c}
          </motion.span>
        ))}
      </span>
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

/* ---------- date / time / venue: each cell is a shortcut ---------- */
const gcalTime = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
const CAL_URL =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent(`${EVENT.name} – Startup Pitch Challenge`)}` +
  `&dates=${gcalTime(EVENT.startsAt)}/${gcalTime(EVENT.endsAt)}` +
  `&location=${encodeURIComponent(`${EVENT.venue}, ${EVENT.college}`)}` +
  `&details=${encodeURIComponent(`Teams of ${EVENT.teamSize}. Bring a laptop with offline presentation software.`)}`;
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(EVENT.college)}`;

function MetaCells() {
  const t = useCountdown(EVENT.startsAt);
  const when = t.done ? "Happening now" : t.days > 1 ? `In ${t.days} days` : t.days === 1 ? "Tomorrow" : `In ${t.hours}h ${t.mins}m`;
  const cells = [
    { k: "Date", v: EVENT.dateLabel, Icon: CalendarPlus, hint: "+ Add to calendar", href: CAL_URL, ext: true, tag: when },
    { k: "Time", v: EVENT.timeLabel, Icon: Clock, hint: "→ See the flow", href: "#flow", ext: false, tag: "3 hrs" },
    { k: "Venue", v: EVENT.venue, Icon: MapPin, hint: "↗ Open in Maps", href: MAPS_URL, ext: true, tag: "SVCE" },
  ];
  return (
    <div className="mt-8 grid grid-cols-3 border border-[#D9A43B]/25 lg:mt-[3svh]">
      {cells.map(({ k, v, Icon, hint, href, ext, tag }, i) => (
        <a
          key={k}
          href={href}
          {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          aria-label={`${k}: ${v}. ${hint.slice(2)}`}
          className={`group relative overflow-hidden p-3 text-left sm:p-4 ${i ? "border-l border-[#D9A43B]/25" : ""}`}
        >
          {/* gold sweep on hover */}
          <span
            aria-hidden
            className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-[#D9A43B]/20 to-transparent transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
          />
          <span className="relative flex items-start justify-between gap-2">
            <span className={`text-[0.6rem] text-[#D9A43B] ${MONO}`}>{k}</span>
            <Icon aria-hidden className="h-4 w-4 shrink-0 text-[#D9A43B]/50 transition duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:text-[#FFC72C]" />
          </span>
          <span className="relative mt-1 block text-[0.8rem] leading-snug sm:text-sm xl:text-base">{v}</span>
          <span className={`relative mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.55rem] ${MONO}`}>
            <span className="border border-[#D9A43B]/40 px-1.5 py-0.5 text-[#FFC72C]">{tag}</span>
            <span className="hidden text-[#A3A3A3] transition-colors group-hover:text-[#FFC72C] sm:inline">{hint}</span>
          </span>
        </a>
      ))}
    </div>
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
        {/* ACE logo: top-left corner, in the strip beside the site navbar */}
        <motion.img
          {...fadeUp(0)}
          src="/ace_logo.png"
          alt="ACE – Association of Computer Engineers, Dept. of CSE, SVCE"
          width={80}
          height={80}
          className="absolute inset-x-0 top-[10px] z-10 mx-auto h-16 w-16 object-contain sm:h-20 sm:w-20 lg:left-16 lg:right-auto lg:top-7 lg:mx-0"
        />

        <div className="relative mx-auto grid max-w-[100rem] gap-12 px-5 lg:px-10 pb-16 pt-10 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[auto_auto] lg:items-center lg:justify-center lg:gap-20 lg:py-4">
          {/* ---------- LEFT: giant type (centred on phones, left-aligned on desktop) ---------- */}
          <div className="text-center lg:text-left">
            <h1 className={`${DISPLAY} leading-[0.95] max-sm:-mx-3`}>
              <SplitWordmark ready={ready} className="text-[16vw] tracking-[-0.045em] sm:text-[clamp(2.8rem,15vw,7rem)] sm:tracking-[-0.02em] lg:text-[clamp(3.5rem,min(8vw,17svh),9.5rem)]" />
              <MaskLine i={1} ready={ready} className="text-[clamp(1.4rem,6.6vw,2.6rem)] text-[#FFFFFF]/90 lg:text-[clamp(1.4rem,min(3.4vw,5.5svh),3.4rem)]">
                Think. Strategize.
              </MaskLine>
              <MaskLine i={2} ready={ready} className={`text-[clamp(1.4rem,6.6vw,2.6rem)] lg:text-[clamp(1.4rem,min(3.4vw,5.5svh),3.4rem)] ${GOLD}`}>
                Innovate. Pitch.
              </MaskLine>
            </h1>

            <motion.div {...fadeUp(0.55)}>
              {/* phones: short and punchy */}
              <p className={`mt-6 text-[0.78rem] leading-loose text-[#A3A3A3] sm:hidden ${MONO}`}>
                <span className="block text-[#FFFFFF]">Surprise problem. Teams of {EVENT.teamSize}.</span>
                <span className="block">No AI. No internet.</span>
                <span className="block text-[#FFC72C]">Just your pitch.</span>
              </p>
              <p className="mx-auto mt-8 hidden max-w-xl text-[#A3A3A3] sm:block lg:mx-0 lg:mt-[3svh] xl:max-w-2xl xl:text-lg">
                An unexpected <span className="text-[#FFFFFF]">problem</span>. An innovative{" "}
                <span className="text-[#FFFFFF]">solution</span>. A winning <span className="text-[#FFFFFF]">pitch</span>. Teams of{" "}
                {EVENT.teamSize} turn a surprise business problem into a startup and pitch it to the judges, with no AI and no internet.
              </p>

              {/* meta cells */}
              <MetaCells />

              <div className="mt-8 flex flex-wrap justify-center gap-3 lg:mt-[3svh] lg:justify-start">
                <SwapButton href="#register" label="Register your team" hoverLabel="Only 25 slots" />
                <SwapButton href="#challenge" label="How it works" hoverLabel="See the flow" ghost />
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

      {/* ---------- double marquee: two tapes crossing in an X (gold one on top) ---------- */}
      <div className="relative z-10 overflow-hidden py-8" aria-hidden>
        <Marquee
          items={MARQUEE_TOP}
          stitch="border-[#000000]/25"
          className="relative z-10 -mx-[5%] w-[110%] -rotate-[2deg] bg-gradient-to-b from-[#E8B84A] via-[#D9A43B] to-[#B8862A] py-1.5 text-[#000000] shadow-[inset_0_2px_0_#FFD970,inset_0_-2px_0_#7A5512,0_14px_30px_rgba(0,0,0,.65)]"
        />
        <Marquee
          items={MARQUEE_BOTTOM}
          reverse
          stitch="border-[#D9A43B]/35"
          className="-mx-[5%] -mt-4 w-[110%] rotate-[1.5deg] border-y-2 border-[#D9A43B] bg-[#000000] py-1.5 text-[#FFFFFF] shadow-[0_14px_30px_rgba(0,0,0,.65)]"
        />
      </div>
    </>
  );
}
