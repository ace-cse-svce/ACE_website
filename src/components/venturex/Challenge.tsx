import { STATS } from "./data";
import { DISPLAY, MONO } from "./styles";
import { Brackets, Reveal, Title } from "./ui";
import { pad } from "./useCountdown";

/** "The challenge": intro + 4 numbered stat cards (busybox ←01 cards with brackets). */
export default function Challenge() {
  return (
    <section id="challenge" className="scroll-mt-20 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <div className="grid items-end gap-8 lg:grid-cols-2">
          <Title tag="The challenge" white="Not just" gold="an idea." />
          <Reveal>
            <p className="max-w-lg text-lg text-[#B9AE9C] lg:ml-auto">
              You get a real-world business problem you haven't seen before. Break it down, find who it hurts, build a business model
              and pitch it like you're asking investors for money. You have to show how the idea would actually{" "}
              <span className="text-[#F4EBDD]">work as a business</span>.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <article className="group relative flex h-56 flex-col justify-between border border-[#D9A43B]/15 bg-gradient-to-b from-[#1A1408] to-[#0B0905] p-6 transition duration-300 hover:border-[#D9A43B]/50 sm:h-64">
                <Brackets className="opacity-0 transition duration-300 group-hover:opacity-100" />
                <span className={`text-[0.65rem] text-[#D9A43B] ${MONO}`}>←{pad(i + 1)}</span>
                <div>
                  <div className={`${DISPLAY} text-7xl leading-none text-[#F4EBDD] transition duration-300 group-hover:text-[#F2C66D]`}>{s.n}</div>
                  <h3 className={`mt-3 text-xs text-[#F4EBDD] ${MONO}`}>{s.title}</h3>
                  <p className="mt-1 text-sm text-[#B9AE9C]">{s.text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
