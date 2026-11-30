import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { MotionConfig } from "framer-motion";
import poster from "@/assets/venturex/venturex-poster.jpg";
import { EVENT } from "@/components/venturex/data";
import { speckles } from "@/components/venturex/styles";
import Preloader from "@/components/venturex/Preloader";
import Hero from "@/components/venturex/Hero";
import Challenge from "@/components/venturex/Challenge";
import EventFlow from "@/components/venturex/EventFlow";
import PitchList from "@/components/venturex/PitchList";
import RulesJudging from "@/components/venturex/RulesJudging";
import RegisterSection from "@/components/venturex/RegisterSection";
import Faq from "@/components/venturex/Faq";
import Closing from "@/components/venturex/Closing";
import VentureXFooter from "@/components/venturex/VentureXFooter";
import FloatingCta from "@/components/venturex/FloatingCta";
import NegativeCursor from "@/components/venturex/NegativeCursor";

const PAUSE_KEY = "venturex-motion-paused";

/** Footer "Pause motion" button – remembered on this device. */
function usePausedMotion() {
  const [paused, setPaused] = useState(() => {
    try {
      return localStorage.getItem(PAUSE_KEY) === "1";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(PAUSE_KEY, paused ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [paused]);
  return [paused, () => setPaused((p) => !p)] as const;
}

/** Alt+G toggles a 12-column layout grid (handy while designing, harmless for visitors). */
function useGridOverlay() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.code === "KeyG") {
        e.preventDefault();
        setOn((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return on;
}

export default function VentureX() {
  const [ready, setReady] = useState(false);
  const [paused, togglePaused] = usePausedMotion();
  const grid = useGridOverlay();

  return (
    <MotionConfig reducedMotion={paused ? "always" : "user"}>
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
          href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@1,800;1,900&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;700&family=Caveat:wght@600&display=swap"
          rel="stylesheet"
        />
      </Helmet>

      <Preloader onDone={() => setReady(true)} />

      <div className="relative min-h-screen overflow-x-clip bg-[#000000] font-['Inter',system-ui,sans-serif] text-[#FFFFFF] selection:bg-[#D9A43B] selection:text-[#000000]">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-30" style={speckles} />

        <div className="relative">
          <Hero ready={ready} />

          <Challenge />
          <EventFlow />
          <PitchList />
          <RulesJudging />

          <RegisterSection />
          <Faq />
          <Closing />
          <VentureXFooter paused={paused} onTogglePause={togglePaused} />
        </div>

        {grid && (
          <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] mx-auto grid max-w-[100rem] grid-cols-12 gap-4 px-5 lg:px-10">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className="bg-[#D9A43B]/10" />
            ))}
          </div>
        )}
      </div>

      <FloatingCta />
      <NegativeCursor />
    </MotionConfig>
  );
}
