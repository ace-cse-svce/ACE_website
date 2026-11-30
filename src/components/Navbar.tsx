import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import GlobalSearch from "@/components/GlobalSearch";
import { navLinks, type NavLink } from "@/data/navLinks";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Home");
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeRect, setActiveRect] = useState({ left: 0, width: 0 });
  const navRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isDarkThemeRoute = location.pathname.startsWith("/events/master-before-you-compete") || location.pathname.startsWith("/events/prompt-forge") || location.pathname.startsWith("/events/venturex");

  // VentureX page: black + gold theme instead of the cyan accents
  const vx = location.pathname.startsWith("/events/venturex");
  const isManualClick = useRef(false);

  // Update active pill position
  useEffect(() => {
    const updateRect = () => {
      const el = navRefs.current[activeTab];
      if (el) {
        setActiveRect({ left: el.offsetLeft, width: el.offsetWidth });
      }
    };
    
    updateRect();
    
    // Ensure we recalculate when fonts load
    if (document.fonts) {
      document.fonts.ready.then(updateRect);
    }

    // Ensure we recalculate if the container or buttons change size
    const observer = new ResizeObserver(() => {
      updateRect();
    });

    Object.values(navRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    window.addEventListener("resize", updateRect);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateRect);
    };
  }, [activeTab]);

  // Scroll observer logic
  useEffect(() => {
    if (location.pathname !== "/") {
      const currentLink = navLinks.find(l => l.href === location.pathname && l.type === "link");
      if (currentLink) setActiveTab(currentLink.name);
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: "-40% 0px -50% 0px",
      threshold: 0,
    };

    const observerCallback: IntersectionObserverCallback = (entries) => {
      if (isManualClick.current) return;

      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const link = navLinks.find((l) => l.target === `#${entry.target.id}`);
          if (link) setActiveTab(link.name);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    navLinks.forEach((link) => {
      if (link.type === "scroll" && link.target) {
        const el = document.querySelector(link.target);
        if (el) observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  // Scroll background logic
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Navigation handler
  const handleNavClick = (link: NavLink) => {
    setIsOpen(false);
    setActiveTab(link.name);
    isManualClick.current = true;

    if (link.type === "scroll" && link.target) {
      const performScroll = () => {
        const element = document.querySelector(link.target!);
        if (element) {
          const yOffset = -100;
          const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: "smooth" });
        }
        setTimeout(() => { isManualClick.current = false; }, 800);
      };

      if (location.pathname !== "/") {
        navigate("/");
        setTimeout(performScroll, 150);
      } else {
        performScroll();
      }
    } else {
      navigate(link.href);
      setTimeout(() => { isManualClick.current = false; }, 800);
    }
  };

  return (
    <>
      <div className="fixed top-0 inset-x-0 z-[100] flex justify-center pt-4 sm:pt-6 px-4 pointer-events-none">
        <motion.nav
          layout
          layoutRoot
          className={`pointer-events-auto relative flex items-center justify-between gap-4 transition-all duration-500 ${
            isDarkThemeRoute ? "w-auto ml-auto md:mx-auto" : "w-full md:w-auto"
          } ${
            vx
              ? `p-1.5 rounded-full md:py-1.5 md:px-6 bg-[#000000]/75 backdrop-blur-[30px] border border-[#D9A43B]/30 ${isScrolled ? "shadow-[0_10px_30px_rgba(0,0,0,.6)]" : "shadow-lg"}`
              : isDarkThemeRoute
              ? isScrolled
                ? "p-1.5 rounded-full md:py-1.5 md:px-6 bg-[#13131A]/70 backdrop-blur-[30px] border border-[rgba(255,255,255,0.05)] shadow-xl"
                : "p-1.5 rounded-full md:py-1.5 md:px-6 bg-[#13131A]/60 backdrop-blur-[30px] border border-[rgba(255,255,255,0.05)] shadow-lg"
              : isScrolled
                ? "py-3 px-6 rounded-2xl md:py-1.5 md:px-4 md:rounded-full bg-white/90 backdrop-blur-xl border border-zinc-200/50 shadow-sm"
                : "py-3 px-6 rounded-2xl md:py-1.5 md:px-4 md:rounded-full bg-white/80 backdrop-blur-lg border border-white/50 shadow-sm"
          }`}
          style={{ maxWidth: "1280px" }}
        >
          {/* Logo Section */}
          {!isDarkThemeRoute && (
            <div onClick={() => handleNavClick(navLinks[0])} className="flex items-center gap-3 cursor-pointer group shrink-0">
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 bg-teal-400 blur-[20px] opacity-0 group-hover:opacity-30 transition-opacity duration-500 rounded-full" />
                <img src="/ace_logo1.webp" alt="ACE Logo" className="relative w-10 h-10 object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-110" />
              </div>
              <span className="font-black tracking-tight text-xl bg-gradient-to-r from-teal-700 to-emerald-800 bg-clip-text text-transparent">ACE</span>
            </div>
          )}

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1 relative">
            {/* Manual sliding pill to fix layoutId scroll bug */}
            <motion.div
              className={`absolute top-0 bottom-0 rounded-full overflow-hidden ${vx ? "bg-gradient-to-b from-[#D9A43B]/15 to-transparent border border-[#D9A43B]/70 shadow-[0_0_16px_rgba(255,199,44,0.18)]" : isDarkThemeRoute ? "bg-gradient-to-b from-white/[0.04] to-transparent border border-[#00F2FE]/50 shadow-[0_0_15px_rgba(0,242,254,0.1)]" : "bg-gradient-to-r from-teal-400 to-emerald-500 shadow-[0_4px_15px_rgba(20,184,166,0.3)]"}`}
              animate={{ left: activeRect.left, width: activeRect.width }}
              transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
            >
              {isDarkThemeRoute && <div className={`absolute top-0 inset-x-2 h-[1px] bg-gradient-to-r from-transparent ${vx ? "via-[#FFC72C]" : "via-[#00F2FE]"} to-transparent opacity-90 ${vx ? "shadow-[0_1px_8px_rgba(255,199,44,0.8)]" : "shadow-[0_1px_8px_rgba(0,242,254,0.8)]"}`} />}
            </motion.div>

            {navLinks.map((link) => {
              const isActive = activeTab === link.name;
              return (
                <button
                  key={link.name}
                  ref={(el) => (navRefs.current[link.name] = el)}
                  onClick={() => handleNavClick(link)}
                  onMouseEnter={() => setHoveredTab(link.name)}
                  onMouseLeave={() => setHoveredTab(null)}
                  className={`relative px-5 py-2 font-bold transition-all duration-300 rounded-full ${
                    vx
                      ? `font-['JetBrains_Mono',ui-monospace,monospace] text-[0.68rem] uppercase tracking-[0.14em] ${isActive ? "text-[#FFC72C]" : "text-[#A3A3A3] hover:text-[#FFC72C]"}`
                      : isDarkThemeRoute
                      ? isActive ? "text-white text-xs tracking-wide" : "text-slate-300 opacity-60 hover:opacity-100 hover:text-white text-xs tracking-wide"
                      : isActive ? "text-sm text-white" : "text-sm text-zinc-700 hover:text-teal-700"
                  }`}
                >
                  {(hoveredTab === link.name && !isActive) && (
                    <motion.div layoutId="nav-spotlight" className={`absolute inset-0 rounded-full ${vx ? "bg-[#D9A43B]/[0.08]" : isDarkThemeRoute ? "bg-white/[0.02]" : "bg-teal-50/50"}`} transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </button>
              );
            })}
          </div>

          {/* Search + Join Us CTA (desktop) */}
          {!isDarkThemeRoute && (
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <GlobalSearch isDarkMode={isDarkThemeRoute} />
            </div>
          )}

          {/* Mobile Toggle */}
          <div className="flex md:hidden items-center gap-1 w-full justify-end">
            {!isDarkThemeRoute && <GlobalSearch isDarkMode={isDarkThemeRoute} />}
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isOpen}
              className={`p-2 rounded-full transition-colors active:scale-95 ${
                vx
                  ? "text-[#D9A43B] hover:text-[#FFC72C] hover:bg-[#D9A43B]/10"
                  : isDarkThemeRoute
                  ? "text-[#A1A1AA] hover:text-white hover:bg-white/5"
                  : "text-zinc-700 hover:text-teal-600 hover:bg-white/50"
              }`}
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </motion.nav>

        {/* Mobile Menu Dropdown */}
        <AnimatePresence>
          {isOpen && (
            <motion.div initial={{ opacity: 0, scale: 0.95, y: -20 }} animate={{ opacity: 1, scale: 1, y: 12 }} exit={{ opacity: 0, scale: 0.95, y: -10 }} className="pointer-events-auto absolute top-full left-4 right-4 md:hidden">
              <div className={`${vx ? "bg-[#000000]/95 border-[#D9A43B]/30 shadow-2xl" : isDarkThemeRoute ? "bg-[#13131A]/95 border-[rgba(255,255,255,0.08)] shadow-2xl" : "bg-white/95 border-zinc-200/50 shadow-xl"} backdrop-blur-xl border rounded-2xl p-2 flex flex-col gap-1 overflow-hidden`}>
                {navLinks.map((link, idx) => {
                  const isActive = activeTab === link.name;
                  return (
                    <motion.button
                      key={link.name}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => handleNavClick(link)}
                      className={`w-full flex items-center justify-between p-4 rounded-xl text-left transition-all ${
                        vx
                          ? `font-['JetBrains_Mono',ui-monospace,monospace] text-sm uppercase tracking-[0.14em] ${isActive ? "bg-[#D9A43B]/10 text-[#FFC72C] font-bold border border-[#D9A43B]/50" : "text-[#A3A3A3] hover:bg-[#D9A43B]/5 hover:text-[#FFC72C]"}`
                          : isActive
                          ? isDarkThemeRoute
                            ? "bg-white/[0.08] text-white font-bold border border-[#00F2FE]/30 shadow-[0_0_15px_rgba(0,242,254,0.1)]"
                            : "bg-gradient-to-r from-teal-400 to-emerald-500 text-white font-bold shadow-md"
                          : isDarkThemeRoute
                            ? "text-[#A1A1AA] hover:bg-white/5 hover:text-white font-medium"
                            : "text-zinc-600 hover:bg-zinc-50 font-medium"
                      }`}
                    >
                      <span>{link.name}</span>
                      {isActive && <div className={`w-2 h-2 rounded-full animate-pulse ${vx ? "bg-[#FFC72C]" : isDarkThemeRoute ? "bg-[#00F2FE]" : "bg-white"}`} />}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
