import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { MotionConfig } from "framer-motion";
import poster from "@/assets/venturex/venturex-poster.jpg";
import { EVENT } from "@/components/venturex/data";
import { MONO, speckles } from "@/components/venturex/styles";
import Preloader from "@/components/venturex/Preloader";
import Hero from "@/components/venturex/Hero";
import Challenge from "@/components/venturex/Challenge";
import EventFlow from "@/components/venturex/EventFlow";
import PitchList from "@/components/venturex/PitchList";
import RulesJudging from "@/components/venturex/RulesJudging";
import Leaders from "@/components/venturex/Leaders";

export default function VentureX() {
  const [ready, setReady] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <Helmet>
        <title>VentureX – Startup Pitch Challenge | ACE, SVCE</title>
        <meta
          name="description"
          content={`VentureX by ACE, SVCE: a surprise business problem, no AI, no internet, just your ideas. Teams of 2 pitch to judges on ${EVENT.dateLabel}.`}
        />
        <meta property="og:title" content="VentureX – Think. Strategize. Innovate. Pitch." />
        <meta property="og:image" content={poster} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;700&family=Caveat:wght@600&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <Preloader onDone={() => setReady(true)} />

      <div className="relative min-h-screen overflow-x-clip bg-[#0B0905] font-['Inter',system-ui,sans-serif] text-[#F4EBDD] selection:bg-[#D9A43B] selection:text-[#0B0905]">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-30" style={speckles} />

        <div className="relative">
          <Hero ready={ready} />
          <Challenge />
          <EventFlow />
          <PitchList />
          <RulesJudging />
          <Leaders />

          {/* TEMP anchor so "Register your team" works: replaced in Phase 7 */}
          <section id="register" className="scroll-mt-20 border-t border-[#D9A43B]/15 py-32 text-center">
            <p className={`text-xs text-[#B9AE9C] ${MONO}`}>#register · Phase 7</p>
          </section>
        </div>
      </div>
    </MotionConfig>
  );
}
