import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LEADERS } from "./data";
import { DISPLAY, MONO } from "./styles";
import { Brackets } from "./ui";

const EASE = [0.22, 1, 0.36, 1] as const;
const INTERVAL = 4000; // ms each leader stays on screen

const initialsOf = (name: string) =>
  name
    .replace(/^(dr|mr|mrs|ms)\.?\s+/i, "")
    .split(/\s+/)
    .filter((w) => /[A-Za-z]/.test(w[0]))
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

/**
 * Hero frame: ONE leader at a time – big portrait, small quote underneath.
 * Auto-advances; pauses on hover / focus and when motion is reduced.
 * Colour photo; initials are used until a photo URL is set in data.ts.
 */
export default function LeaderFrame({ ready }: { ready: boolean }) {
  const reduced = useReducedMotionConfig();
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const n = LEADERS.length;
  const leader = LEADERS[i];
  const playing = ready && !hold && !reduced;

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setI((v) => (v + 1) % n), INTERVAL);
    return () => window.clearTimeout(t);
  }, [i, playing, n]);

  const go = (d: number) => setI((v) => (v + d + n) % n);
  const showPhoto = !!leader.photo && !failed[leader.name];

  return (
    <motion.figure
      initial={{ opacity: 0, y: 30 }}
      animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ delay: 0.35, duration: 0.9, ease: EASE }}
      className="mx-auto w-full max-w-md self-center lg:max-w-none"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
      aria-roledescription="carousel"
      aria-label="Words from great leaders"
    >
      <div className="relative p-2">
        <Brackets size={18} />

        {/* portrait */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0A0A0A]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={leader.name}
              className="absolute inset-0"
              initial={reduced ? false : { opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
              transition={{ duration: reduced ? 0 : 0.55, ease: EASE }}
            >
              {showPhoto ? (
                <>
                  {/* blurred copy fills the frame behind… */}
                  <img
                    src={leader.photo}
                    alt=""
                    aria-hidden
                    className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl"
                  />
                  {/* …the whole photo, zoomed out so the full face and shoulders show */}
                  <img
                    src={leader.photo}
                    alt={`Portrait of ${leader.name}`}
                    onError={() =>
                      setFailed((f) => ({ ...f, [leader.name]: true }))
                    }
                    className="relative h-full w-full object-contain"
                    style={{ objectPosition: leader.focus ?? "50% 0%" }}
                  />
                </>
              ) : (
                <div
                  aria-hidden
                  className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_35%,#2E2200_0%,#0A0A0A_70%)]"
                >
                  <span
                    className={`${DISPLAY} bg-gradient-to-b from-[#FFC72C] to-[#8A6418] bg-clip-text px-[0.12em] text-[9rem] leading-none text-transparent`}
                  >
                    {initialsOf(leader.name)}
                  </span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* bottom fade + name + quote (quote sits inside the frame so the hero fits one screen) */}
          {/* fade only behind the text (bottom ~45%), so faces higher up stay clear */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-[#000000] from-25% via-[#000000]/70 to-transparent"
          />
          <div
            className="absolute inset-x-0 bottom-0 p-5"
            aria-live={playing ? "off" : "polite"}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={leader.name}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: reduced ? 0 : 0.45,
                  delay: reduced ? 0 : 0.15,
                  ease: EASE,
                }}
              >
                <p
                  className={`${DISPLAY} text-lg leading-tight text-[#FFFFFF] sm:text-xl`}
                >
                  {leader.name}
                </p>
                <p
                  className={`mt-1.5 text-[0.55rem] uppercase tracking-[0.16em] text-[#D9A43B] ${MONO}`}
                >
                  {leader.role}
                </p>
                <blockquote className="mt-2 border-l-2 border-[#D9A43B] pl-3 text-[0.72rem] leading-relaxed text-[#E5E5E5]">
                  “{leader.quote}”
                </blockquote>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* progress */}
          {playing && (
            <motion.span
              key={i}
              aria-hidden
              className="absolute inset-x-0 top-0 h-[2px] origin-left bg-[#FFC72C]"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: INTERVAL / 1000, ease: "linear" }}
            />
          )}
        </div>
      </div>

      {/* controls */}
      <div
        className={`mt-3 flex items-center justify-between px-2 text-[0.62rem] text-[#A3A3A3] ${MONO}`}
      >
        <span>
          <span className="text-[#D9A43B]">
            {String(i + 1).padStart(2, "0")}
          </span>{" "}
          / {String(n).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous leader"
            className="grid h-8 w-8 place-items-center border border-[#D9A43B]/40 text-[#D9A43B] transition-colors hover:bg-[#D9A43B] hover:text-[#000000] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D9A43B] motion-reduce:transition-none"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next leader"
            className="grid h-8 w-8 place-items-center border border-[#D9A43B]/40 text-[#D9A43B] transition-colors hover:bg-[#D9A43B] hover:text-[#000000] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D9A43B] motion-reduce:transition-none"
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </motion.figure>
  );
}
