import type { ReactNode } from "react";
import { motion, useReducedMotionConfig } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { DISPLAY, GOLD, MONO } from "./styles";

/* ---------- reveal on scroll ---------- */
export const Reveal = ({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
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
export const Title = ({ tag, white, gold, center, className = "" }: { tag: string; white: string; gold: string; center?: boolean; className?: string }) => (
  <Reveal className={`${center ? "text-center" : ""} ${className}`}>
    <Tag>{tag}</Tag>
    <h2 className={`${DISPLAY} mt-5 text-[clamp(2.2rem,6.5vw,5.5rem)] leading-[0.88]`}>
      {white} <span className={GOLD}>{gold}</span>
    </h2>
  </Reveal>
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

/* ---------- crosshair + rays ---------- */
const RAY_ANGLES = [-152, -128, -100, -64, -38, -14, 22, 48, 78, 112, 140, 168];
export const Rays = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} preserveAspectRatio="none">
    <line x1="50%" y1="0" x2="50%" y2="100%" stroke="rgba(217,164,59,.14)" />
    <line x1="0" y1="50%" x2="100%" y2="50%" stroke="rgba(217,164,59,.14)" />
    {RAY_ANGLES.map((a, i) => {
      const r = 30 + (i % 3) * 9;
      const x = 50 + Math.cos((a * Math.PI) / 180) * r;
      const y = 50 + Math.sin((a * Math.PI) / 180) * r * 1.3;
      return (
        <g key={a}>
          <line x1="50%" y1="50%" x2={`${x}%`} y2={`${y}%`} stroke="rgba(217,164,59,.18)" />
          <circle cx={`${x}%`} cy={`${y}%`} r="2" fill="rgba(255,199,44,.5)" />
        </g>
      );
    })}
  </svg>
);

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
  // Framer applies reducedMotion only when an animation starts → remount the loop when "Pause motion" flips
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
export const Marquee = ({ items, reverse, className = "" }: { items: string[]; reverse?: boolean; className?: string }) => {
  const row = [...items, ...items, ...items];
  const reduced = useReducedMotionConfig(); // see GlassCube
  return (
    <div className={`flex overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div
        key={String(reduced)}
        className="flex shrink-0"
        animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        {[...row, ...row].map((w, i) => (
          <span key={i} className={`${DISPLAY} flex items-center px-5 text-[clamp(1.4rem,3vw,2.4rem)]`}>
            {w}
            <span className="ml-10 text-[0.6em]">✱</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
};

/* ---------- swap button: arrow circle slides across, white wipes in behind, label swaps ---------- */
// hover and keyboard focus share the same state (classes written out in full so Tailwind generates them)
const SWAP_T = "transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none";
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
    return (
      <a href={props.href} className={cls}>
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
