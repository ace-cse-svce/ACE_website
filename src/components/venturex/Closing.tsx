import { useEffect, useState } from "react";
import { useReducedMotionConfig } from "framer-motion";
import { Phone } from "lucide-react";
import { POCS } from "./data";
import { DISPLAY, GOLD, MONO } from "./styles";
import { Brackets, Reveal, SwapButton, Tag } from "./ui";

/** Sectors the surprise problem *might* come from: the reel teases them, then always lands back on "Classified". */
const GUESSES = ["FinTech", "HealthTech", "AgriTech", "EdTech", "Climate", "Mobility", "Retail", "Classified"];
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&@$?";

/** Text-scramble reel: each word decodes left → right out of random glyphs, holds, then the next one starts. */
function ProblemReel() {
  const reduced = useReducedMotionConfig();
  const [text, setText] = useState("Classified");

  useEffect(() => {
    if (reduced) return setText("Classified");
    let word = 0;
    let frame = 0;
    const id = setInterval(() => {
      const target = GUESSES[word].toUpperCase();
      const settled = Math.floor(frame / 2); // two ticks per letter
      setText(
        [...target].map((c, i) => (i < settled ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(""),
      );
      frame++;
      const hold = target === "CLASSIFIED" ? 40 : 18; // linger on the punchline
      if (frame > target.length * 2 + hold) {
        frame = 0;
        word = (word + 1) % GUESSES.length;
      }
    }, 50);
    return () => clearInterval(id);
  }, [reduced]);

  return (
    <p className={`inline-flex items-center gap-3 border border-[#D9A43B]/30 bg-[#000000]/60 px-4 py-2 text-xs sm:text-sm ${MONO}`}>
      <span className="h-2 w-2 animate-pulse rounded-full bg-[#FFC72C] motion-reduce:animate-none" aria-hidden />
      <span className="text-[#A3A3A3]">Problem sector:</span>
      <span className="min-w-[10ch] text-left text-[#FFC72C]" aria-hidden>
        {text}
      </span>
      <span className="sr-only">Classified until the event starts</span>
    </p>
  );
}

/** A phone number is "real" once the placeholder zeros are replaced in data.ts. */
const isRealPhone = (p: string) => !/0{5}/.test(p.replace(/\s/g, ""));

/** closing: classified-problem reel + giant line + CTA, then the POC contact cards. */
export default function Closing() {
  return (
    <section
      id="contact"
      className="relative scroll-mt-20 overflow-hidden bg-[linear-gradient(180deg,#000000_0%,#0A0A0A_60%,#3D2C00_100%)] pb-28 pt-16 md:pb-36 md:pt-20"
    >
      <div className="relative mx-auto max-w-5xl px-5 text-center">
        <Reveal className="mb-8">
          <ProblemReel />
        </Reveal>

        <Reveal>
          <h2 className={`${DISPLAY} text-[clamp(2rem,5vw,4.2rem)] leading-[0.95]`}>
            The problem is a surprise.
            <br />
            <span className={GOLD}>Your pitch shouldn't be.</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <SwapButton href="#register" label="Lock your slot" hoverLabel="Grab it now" className="mt-10" />
        </Reveal>

        <div className="mt-20">
          <Reveal>
            <Tag>Questions? Talk to us</Tag>
          </Reveal>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {POCS.map((p) => {
              const real = isRealPhone(p.phone);
              const inner = (
                <>
                  <Brackets size={10} className="opacity-0 transition group-hover:opacity-100 motion-reduce:transition-none" />
                  <div>
                    <p className={`text-[0.6rem] text-[#D9A43B] ${MONO}`}>{p.role}</p>
                    <p className={`${DISPLAY} mt-1 text-2xl`}>{p.name}</p>
                    <p className="mt-1 font-['JetBrains_Mono',ui-monospace,monospace] text-xs text-[#A3A3A3]">
                      {real ? p.phone : "Number coming soon"}
                    </p>
                  </div>
                  {real && <Phone aria-hidden className="h-5 w-5 text-[#D9A43B] transition group-hover:rotate-12 motion-reduce:transition-none" />}
                </>
              );
              const cls =
                "group relative flex items-center justify-between border border-[#D9A43B]/25 bg-[#000000]/60 p-5 text-left backdrop-blur transition hover:border-[#D9A43B] motion-reduce:transition-none";
              return (
                <Reveal key={p.name}>
                  {real ? (
                    <a href={`tel:${p.phone.replace(/\s/g, "")}`} aria-label={`Call ${p.name}, ${p.role}, ${p.phone}`} className={cls}>
                      {inner}
                    </a>
                  ) : (
                    <div className={cls}>{inner}</div>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
