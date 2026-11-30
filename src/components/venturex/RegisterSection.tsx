import { EVENT } from "./data";
import { MONO } from "./styles";
import { Brackets, Reveal, Title } from "./ui";
import RegisterForm from "./RegisterForm";

/** #register – title + notes on the left, the form in a bracketed box on the right. */
export default function RegisterSection() {
  return (
    <section id="register" className="scroll-mt-20 border-y border-[#D9A43B]/15 bg-[#0A0A0A] py-24 md:py-32">
      <div className="mx-auto grid max-w-[100rem] gap-14 px-5 lg:px-10 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <Title tag="Limited slots" white="Register" gold="your team." />
          <Reveal>
            <p className="mt-6 max-w-md text-[#A3A3A3]">
              Only {EVENT.maxTeams} teams can take part. Grab your teammate and lock in your slot before it fills up.
            </p>
            <ul className={`mt-8 space-y-2 text-[0.65rem] text-[#A3A3A3] ${MONO}`}>
              <li>
                <span className="text-[#D9A43B]">→</span> Team of exactly {EVENT.teamSize}
              </li>
              <li>
                <span className="text-[#D9A43B]">→</span> One registration per team
              </li>
              <li>
                <span className="text-[#D9A43B]">→</span> Bring · laptop · offline PPT software · charger
              </li>
            </ul>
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
