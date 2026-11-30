import { EVENT } from "./data";
import { DISPLAY, GOLD, MONO } from "./styles";
import { Brackets, Reveal, Title } from "./ui";
import RegisterForm from "./RegisterForm";

const NEXT = [
  ["Register", "Fill in both members' details and submit. Takes a minute."],
  [
    "Check your inbox",
    "Both of you get a confirmation email with your team slot number.",
  ],
  [
    "Show up & pitch",
    `Arrive by ${EVENT.timeLabel.split(" –")[0]} on ${EVENT.dateLabel}. The problem is revealed on the spot.`,
  ],
] as const;

/** #register – title + notes on the left, the form in a bracketed box on the right. */
export default function RegisterSection() {
  return (
    <section
      id="register"
      className="scroll-mt-20 border-y border-[#D9A43B]/15 bg-[#0A0A0A] py-24 md:py-32"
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
            <ul
              className={`mt-8 space-y-2 text-[0.65rem] text-[#A3A3A3] ${MONO}`}
            >
              <li>
                <span className="text-[#D9A43B]">→</span> Team of exactly{" "}
                {EVENT.teamSize}
              </li>
              <li>
                <span className="text-[#D9A43B]">→</span> One registration per
                team
              </li>
              <li>
                <span className="text-[#D9A43B]">→</span> Bring · laptop ·
                offline PPT software · charger
              </li>
            </ul>
          </Reveal>

          {/* what happens next */}
          <Reveal>
            <ol className="mt-12 max-w-md border-l border-[#D9A43B]/25">
              {NEXT.map(([title, text], i) => (
                <li key={title} className="relative pb-7 pl-7 last:pb-0">
                  <span
                    aria-hidden
                    className={`absolute -left-[0.8rem] top-0 grid h-6 w-6 place-items-center rounded-full border border-[#D9A43B] bg-[#0A0A0A] text-[0.55rem] font-bold text-[#D9A43B] ${MONO}`}
                  >
                    {i + 1}
                  </span>
                  <p className={`text-[0.7rem] text-[#FFFFFF] ${MONO}`}>
                    {title}
                  </p>
                  <p className="mt-1 text-sm text-[#A3A3A3]">{text}</p>
                </li>
              ))}
            </ol>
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
                  className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-[#0A0A0A]"
                />
                <span
                  aria-hidden
                  className="absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full bg-[#0A0A0A]"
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

        <Reveal>
          <div className="relative border border-[#D9A43B]/25 bg-[#000000] p-6 sm:p-10">
            <Brackets size={18} />
            <RegisterForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
