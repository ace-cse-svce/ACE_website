import { ArrowRight, Phone } from "lucide-react";
import { POCS } from "./data";
import { BTN_GOLD, DISPLAY, GOLD, MONO } from "./styles";
import { Brackets, GlassCube, Rays, Reveal, Tag } from "./ui";

/** A phone number is "real" once the placeholder zeros are replaced in data.ts. */
const isRealPhone = (p: string) => !/0{5}/.test(p.replace(/\s/g, ""));

/** busybox-style closing: rays + glass cube + giant line + CTA, then the POC contact cards. */
export default function Closing() {
  return (
    <section
      id="contact"
      className="relative scroll-mt-20 overflow-hidden bg-[linear-gradient(180deg,#0B0905_0%,#1F1607_60%,#4A330B_100%)] py-28 md:py-36"
    >
      <Rays className="opacity-70" />

      <div className="relative mx-auto max-w-5xl px-5 text-center">
        <GlassCube size={64} className="mx-auto mb-12" />

        <Reveal>
          <h2 className={`${DISPLAY} text-[clamp(2.6rem,7.5vw,6rem)] leading-[0.95]`}>
            The problem is a surprise.
            <br />
            <span className={GOLD}>Your pitch shouldn't be.</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <a href="#register" className={`${BTN_GOLD} mt-10`}>
            Lock your slot <ArrowRight aria-hidden className="h-4 w-4" />
          </a>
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
                    <p className="mt-1 font-['JetBrains_Mono',ui-monospace,monospace] text-xs text-[#B9AE9C]">
                      {real ? p.phone : "Number coming soon"}
                    </p>
                  </div>
                  {real && <Phone aria-hidden className="h-5 w-5 text-[#D9A43B] transition group-hover:rotate-12 motion-reduce:transition-none" />}
                </>
              );
              const cls =
                "group relative flex items-center justify-between border border-[#D9A43B]/25 bg-[#0B0905]/60 p-5 text-left backdrop-blur transition hover:border-[#D9A43B] motion-reduce:transition-none";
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
