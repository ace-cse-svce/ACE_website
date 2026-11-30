import { useState } from "react";
import { Check, GraduationCap, Laptop, Users } from "lucide-react";
import { EVENT } from "./data";
import { DISPLAY, GOLD, MONO } from "./styles";
import { Brackets, Reveal, Title } from "./ui";
import RegisterForm from "./RegisterForm";

const CHECKS = [
  ["I'm a first-year student", GraduationCap],
  [`I have a teammate (teams of exactly ${EVENT.teamSize})`, Users],
  ["We have a laptop with offline PPT software", Laptop],
] as const;

/** "Who can join" as a tap-to-check list; all ticked → you're in. */
function EligibilityCheck() {
  const [done, setDone] = useState<boolean[]>(() => CHECKS.map(() => false));
  const all = done.every(Boolean);
  return (
    <div className="mt-10 max-w-md">
      <p className={`text-[0.6rem] text-[#D9A43B] ${MONO}`}>Who can join · tap to check</p>
      <ul className="mt-4 space-y-2">
        {CHECKS.map(([label, Icon], i) => (
          <li key={label}>
            <button
              type="button"
              aria-pressed={done[i]}
              onClick={() => setDone((d) => d.map((v, k) => (k === i ? !v : v)))}
              className={`flex w-full items-center gap-4 border p-3 text-left text-sm transition duration-300 ${
                done[i] ? "border-[#FFC72C]/70 bg-[#D9A43B]/10 text-[#FFFFFF]" : "border-[#D9A43B]/25 text-[#A3A3A3] hover:border-[#D9A43B]/60"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0 text-[#D9A43B]" strokeWidth={1.5} />
              <span className="flex-1">{label}</span>
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center border transition duration-300 ${
                  done[i] ? "border-[#FFC72C] bg-[#FFC72C] text-[#000000]" : "border-[#D9A43B]/50 text-transparent"
                }`}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className={`mt-4 text-[0.65rem] ${MONO} ${all ? "text-[#FFC72C]" : "text-[#A3A3A3]"}`}>
        {all ? "✓ You're in. Fill the form, one registration per team." : `${done.filter(Boolean).length}/${CHECKS.length} checked`}
      </p>
    </div>
  );
}

/** #register – title + notes on the left, the form in a bracketed box on the right. */
export default function RegisterSection() {
  return (
    <section
      id="register"
      className="scroll-mt-20 py-24 md:py-32"
    >
      <div className="mx-auto grid max-w-[100rem] gap-14 px-5 lg:px-10 lg:grid-cols-[.9fr_1.1fr]">
        {/* left column follows the form while it scrolls (desktop) */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Title tag="Limited slots" white="Register" gold="your team." />
          <Reveal>
            <p className="mt-6 max-w-md text-[#A3A3A3]">
              Only {EVENT.maxTeams} teams can take part. Grab your teammate and
              lock in your slot before it fills up.
            </p>
          </Reveal>

          {/* who can join: tap-to-check eligibility */}
          <Reveal>
            <EligibilityCheck />
          </Reveal>

          {/* event ticket */}
          <Reveal>
            <div className="relative mt-12 flex max-w-md overflow-hidden border border-[#D9A43B]/40 bg-[#000000]">
              <div className="flex-1 p-5">
                <p className={`text-[0.6rem] text-[#D9A43B] ${MONO}`}>
                  Admit one team · {EVENT.teamSize} members
                </p>
                <p className={`${DISPLAY} mt-2 text-3xl leading-none`}>
                  Venture<span className={GOLD}>X</span>
                </p>
                <dl
                  className={`mt-4 grid grid-cols-2 gap-3 text-[0.6rem] ${MONO}`}
                >
                  <div>
                    <dt className="text-[#A3A3A3]">Date</dt>
                    <dd className="mt-0.5 text-[#FFFFFF]">{EVENT.dateLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-[#A3A3A3]">Time</dt>
                    <dd className="mt-0.5 text-[#FFFFFF]">{EVENT.timeLabel}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[#A3A3A3]">Venue</dt>
                    <dd className="mt-0.5 text-[#FFFFFF]">{EVENT.venue}</dd>
                  </div>
                </dl>
              </div>
              {/* stub, split by a perforated line */}
              <div className="relative grid w-20 place-items-center border-l border-dashed border-[#D9A43B]/50 bg-[#D9A43B]">
                <span
                  aria-hidden
                  className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-[#000000]"
                />
                <span
                  aria-hidden
                  className="absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full bg-[#000000]"
                />
                <span
                  className={`-rotate-90 whitespace-nowrap text-[0.65rem] font-bold text-[#000000] ${MONO}`}
                >
                  {EVENT.maxTeams} slots only
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* sticks too: after registering the box is short, so it rides along with the taller left column */}
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative border border-[#D9A43B]/25 bg-[#000000] p-6 sm:p-10">
            <Brackets size={18} />
            <RegisterForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
