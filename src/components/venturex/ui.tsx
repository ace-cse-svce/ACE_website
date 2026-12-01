import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotionConfig,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { DISPLAY, GOLD, MONO } from "./styles";

/* ---------- reveal on scroll ---------- */
export const Reveal = ({ children, delay = 0, className = "", style }: { children: ReactNode; delay?: number; className?: string; style?: CSSProperties }) => (
  <motion.div
    className={className}
    style={style}
    initial={{ opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "0px 0px -8% 0px" }} // starts as soon as it enters, not at 20% visible
    transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
  >
    {children}
  </motion.div>
);

/* ---------- [■ TAG] ---------- */
export const Tag = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span className={`inline-flex items-center gap-2 border border-[#D9A43B]/40 px-2.5 py-1 text-[0.65rem] text-[#D9A43B] ${MONO} ${className}`}>
    <span className="h-1.5 w-1.5 bg-[#D9A43B]" />
    {children}
  </span>
);

/* ---------- giant two-tone section title ---------- */
const TITLE_EASE = [0.16, 1, 0.3, 1] as const;

/** One title line sliding up out of a mask (same idea as the hero headline). */
const TitleLine = ({ children, delay, className = "" }: { children: ReactNode; delay: number; className?: string }) => (
  <span className="-mx-[0.2em] -mb-[0.08em] block overflow-hidden px-[0.2em] pb-[0.08em]">
    <motion.span
      className={`block ${className}`}
      variants={{ hidden: { y: "105%" }, shown: { y: "0%" } }}
      transition={{ duration: 0.65, delay, ease: TITLE_EASE }}
    >
      {children}
    </motion.span>
  </span>
);

/** Tag fades in, then the white line and the gold line rise out of their masks one after the other. */
export const Title = ({ tag, white, gold, center, className = "" }: { tag: string; white: string; gold: string; center?: boolean; className?: string }) => (
  <motion.div
    className={`${center ? "text-center" : ""} ${className}`}
    initial="hidden"
    whileInView="shown"
    viewport={{ once: true, margin: "0px 0px -8% 0px" }}
  >
    <motion.div
      variants={{ hidden: { opacity: 0, x: -10 }, shown: { opacity: 1, x: 0 } }}
      transition={{ duration: 0.4, ease: TITLE_EASE }}
    >
      <Tag>{tag}</Tag>
    </motion.div>
    <h2 className={`${DISPLAY} mt-5 text-[clamp(2.2rem,6.5vw,5.5rem)] leading-[0.88]`}>
      <TitleLine delay={0.05}>{white}</TitleLine>
      <TitleLine delay={0.13} className={GOLD}>
        {gold}
      </TitleLine>
    </h2>
  </motion.div>
);

/* ---------- corner brackets ---------- */
export const Brackets = ({ size = 14, className = "" }: { size?: number; className?: string }) => {
  const s = { width: size, height: size };
  const c = "pointer-events-none absolute border-[#D9A43B]";
  return (
    // absolute wrapper: never becomes a flex/grid item that shifts the parent's real children
    <span aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      <span style={s} className={`${c} -left-px -top-px border-l-2 border-t-2`} />
      <span style={s} className={`${c} -right-px -top-px border-r-2 border-t-2`} />
      <span style={s} className={`${c} -bottom-px -left-px border-b-2 border-l-2`} />
      <span style={s} className={`${c} -bottom-px -right-px border-b-2 border-r-2`} />
    </span>
  );
};

/* ---------- CSS-3D glass cube ---------- */
export const GlassCube = ({ size = 90, className = "" }: { size?: number; className?: string }) => {
  const half = size / 2;
  const faces = [
    `rotateY(0deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ];
  // Framer applies reducedMotion only when an animation starts → remount the loop when the reduced-motion setting flips
  const reduced = useReducedMotionConfig();
  return (
    <div className={`relative ${className}`} style={{ width: size, height: size, perspective: size * 6 }}>
      <div aria-hidden className="absolute -inset-[120%] rounded-full bg-[radial-gradient(circle,rgba(255,199,44,.28),transparent_60%)] blur-xl" />
      <motion.div
        key={String(reduced)}
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
        initial={{ rotateX: -24, rotateY: 30 }}
        animate={{ rotateY: [30, 390] }}
        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
      >
        {faces.map((t, i) => (
          <div
            key={t}
            className="absolute inset-0 grid place-items-center border border-[#FFC72C]/50 bg-gradient-to-br from-[#FFC72C]/20 via-[#D9A43B]/5 to-transparent"
            style={{ transform: t, backfaceVisibility: "visible" }}
          >
            {i < 4 && <span className={`${DISPLAY} text-[#FFC72C]/80`} style={{ fontSize: size * 0.45 }}>X</span>}
          </div>
        ))}
      </motion.div>
    </div>
  );
};

/* ---------- infinite marquee ---------- */
export const Marquee = ({
  items,
  reverse,
  className = "",
  stitch = "",
}: {
  items: string[];
  reverse?: boolean;
  className?: string;
  /** classes for the dashed "stitch" lines along both edges of the tape */
  stitch?: string;
}) => {
  const row = [...items, ...items, ...items];
  const reduced = useReducedMotionConfig();

  // scroll-reactive ticker: base speed = half the strip every 28s; scrolling speeds it up,
  // scrolling UP flips its direction, hovering slows it right down
  const base = useMotionValue(0); // % offset, kept in (-50, 0]
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-2500, 0, 2500], [-5, 0, 5], { clamp: false });
  const dir = useRef(reverse ? 1 : -1);
  const hovered = useRef(false);

  useAnimationFrame((_, dt) => {
    if (reduced) return;
    const b = boost.get();
    if (b < -0.05) dir.current = reverse ? -1 : 1;
    else if (b > 0.05) dir.current = reverse ? 1 : -1;
    let move = dir.current * (50 / 28) * (Math.min(dt, 50) / 1000) * (1 + Math.abs(b));
    if (hovered.current) move *= 0.15;
    let v = base.get() + move;
    if (v <= -50) v += 50;
    if (v > 0) v -= 50;
    base.set(v);
  });
  const x = useTransform(base, (v) => `${v}%`);

  return (
    <div
      className={`relative flex overflow-hidden whitespace-nowrap ${className}`}
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
    >
      {stitch && <span aria-hidden className={`pointer-events-none absolute inset-x-0 inset-y-1 border-y border-dashed ${stitch}`} />}
      <motion.div className="flex shrink-0 will-change-transform" style={{ x }}>
        {[...row, ...row].map((w, i) => (
          <span key={i} className={`${DISPLAY} flex items-center px-4 text-[clamp(1.05rem,2.2vw,1.75rem)]`}>
            {w}
            <span className="ml-8 inline-block animate-[spin_8s_linear_infinite] text-[0.6em] motion-reduce:animate-none">✱</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
};

/* ---------- swap button: arrow circle slides across, white wipes in behind, label swaps ---------- */
// hover and keyboard focus share the same state (classes written out in full so Tailwind generates them)
const SWAP_T = "transition-all duration-500 [transition-timing-function:cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none";
const SWAP_SIZE = {
  md: {
    box: "h-14 pl-[4.25rem] pr-8 text-[0.72rem] tracking-[0.2em]",
    hoverLabel: "left-8",
    circle: "left-1.5 h-11 w-11 group-hover:left-[calc(100%-3.125rem)] group-focus-visible:left-[calc(100%-3.125rem)]",
    icon: "h-4 w-4",
  },
  sm: {
    box: "h-10 pl-12 pr-5 text-[0.62rem] tracking-[0.16em]",
    hoverLabel: "left-5",
    circle: "left-1 h-8 w-8 group-hover:left-[calc(100%-2.25rem)] group-focus-visible:left-[calc(100%-2.25rem)]",
    icon: "h-3.5 w-3.5",
  },
} as const;

type SwapProps = {
  label: ReactNode;
  hoverLabel: string;
  ghost?: boolean;
  size?: keyof typeof SWAP_SIZE;
  /** Icon inside the circle (default: arrow). */
  icon?: ReactNode;
  className?: string;
} & (
  | { href: string }
  | {
      href?: undefined;
      type?: "button" | "submit";
      onClick?: () => void;
      disabled?: boolean;
      "aria-pressed"?: boolean;
    }
);

export const SwapButton = (props: SwapProps) => {
  const { label, hoverLabel, ghost, size = "md", icon, className = "" } = props;
  const z = SWAP_SIZE[size];
  const cls = `group relative inline-flex items-center overflow-hidden rounded-full border border-[#D9A43B] font-bold uppercase outline-none ${SWAP_T} hover:border-[#FFFFFF] focus-visible:border-[#FFFFFF] focus-visible:ring-2 focus-visible:ring-[#FFC72C] focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:pointer-events-none disabled:opacity-50 ${MONO} ${z.box} ${
    ghost ? "text-[#D9A43B]" : "bg-[#D9A43B] text-[#000000]"
  } ${className}`;

  const inner = (
    <>
      {/* white wipe, left → right */}
      <span aria-hidden className={`absolute inset-0 origin-left scale-x-0 bg-[#FFFFFF] ${SWAP_T} group-hover:scale-x-100 group-focus-visible:scale-x-100`} />

      {/* labels */}
      <span className={`relative whitespace-nowrap ${SWAP_T} group-hover:-translate-y-4 group-hover:opacity-0 group-focus-visible:-translate-y-4 group-focus-visible:opacity-0`}>
        {label}
      </span>
      <span
        aria-hidden
        className={`absolute inset-y-0 flex translate-y-4 items-center whitespace-nowrap text-[#000000] opacity-0 ${z.hoverLabel} ${SWAP_T} group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100`}
      >
        {hoverLabel}
      </span>

      {/* icon circle: left → right, black on the white wipe */}
      <span
        aria-hidden
        className={`absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-full ${z.circle} ${
          ghost
            ? "bg-[#D9A43B] text-[#000000] group-hover:bg-[#000000] group-hover:text-[#FFFFFF] group-focus-visible:bg-[#000000] group-focus-visible:text-[#FFFFFF]"
            : "bg-[#000000] text-[#D9A43B] group-hover:text-[#FFFFFF] group-focus-visible:text-[#FFFFFF]"
        } ${SWAP_T}`}
      >
        {icon ?? <ArrowRight className={z.icon} />}
      </span>
    </>
  );

  if (props.href !== undefined) {
    const external = props.href.startsWith("http");
    return (
      <a
        href={props.href}
        className={cls}
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      >
        {inner}
      </a>
    );
  }
  const b = props as Extract<SwapProps, { href?: undefined }>;
  return (
    <button type={b.type ?? "button"} onClick={b.onClick} disabled={b.disabled} aria-pressed={b["aria-pressed"]} className={cls}>
      {inner}
    </button>
  );
};

/* ---------- section entrances: each section arrives its own way ---------- */
const FULL = "inset(0% 0% 0% 0%)";
const ENTRANCES = {
  // horizontal wipe with a short drift, like a slide transition
  left: { from: { clipPath: "inset(0% 100% 0% 0%)", x: -24 }, to: { clipPath: FULL, x: 0 } },
  // curtain lifting off the stage, top edge first
  down: { from: { clipPath: "inset(0% 0% 100% 0%)", y: -16 }, to: { clipPath: FULL, y: 0 } },
  // camera aperture opening from the centre
  iris: { from: { clipPath: "circle(0% at 50% 30%)" }, to: { clipPath: "circle(150% at 50% 30%)" } },
  // stage spotlight switching on from above
  spotlight: { from: { clipPath: "circle(0% at 50% 0%)", opacity: 0.4 }, to: { clipPath: "circle(160% at 50% 0%)", opacity: 1 } },
  // a pitch slide pushed up onto the screen, tilting flat as it lands
  deck: {
    from: { y: 60, scale: 0.97, rotateX: 6, opacity: 0, transformPerspective: 1400 },
    to: { y: 0, scale: 1, rotateX: 0, opacity: 1, transformPerspective: 1400 },
  },
  // tilts up off the floor in 3D
  flip: { from: { rotateX: 14, y: 60, opacity: 0, transformPerspective: 1200 }, to: { rotateX: 0, y: 0, opacity: 1, transformPerspective: 1200 } },
  // glides in sideways with a slant that straightens out
  skew: { from: { x: "-8%", skewX: 6, opacity: 0 }, to: { x: "0%", skewX: 0, opacity: 1 } },
} as const;

/**
 * Wraps a whole section. The OUTER box is the one watched for "in view": Chrome counts a fully clipped element
 * as not visible, so a clipped box watching itself would never start. Clip-path is cleared when done
 * so nothing stays clipped and sticky children keep working. Reduced motion → rendered as-is.
 */
export const SectionIn = ({ children, kind }: { children: ReactNode; kind: keyof typeof ENTRANCES }) => {
  const reduced = useReducedMotionConfig();
  if (reduced) return <>{children}</>;
  const { from, to } = ENTRANCES[kind];
  return (
    <motion.div initial="from" whileInView="to" viewport={{ once: true, margin: "0px 0px -5% 0px" }}>
      <motion.div
        variants={{ from, to: { ...to, transitionEnd: { clipPath: "none" } } }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} // fast start, soft landing
      >
        {children}
      </motion.div>
    </motion.div>
  );
};
