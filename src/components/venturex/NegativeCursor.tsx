import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotionConfig, useSpring } from "framer-motion";

/** Elements that turn the ring into the negative mask: the ACE logo, headings and buttons / links. */
const GROW_ON = "img[src$='ace_logo.png'], h1, h2, a, button, [role='button']";
const SIZE = 120; // ring size when grown (px)
const RING = 36 / SIZE; // resting ring ≈ 36px
const BORDER = 1.5 / RING; // so the resting ring's line renders ~1.5px after scaling

/** Hide the native arrow on this page (mouse only); text fields keep their I-beam. */
const HIDE_NATIVE = `
html.vx-cursor, html.vx-cursor * { cursor: none !important; }
html.vx-cursor input, html.vx-cursor textarea, html.vx-cursor select { cursor: text !important; }
`;

/**
 * Custom cursor: a dot (follows exactly) inside a ring (follows with a little lag).
 * Both use mix-blend-mode "difference", so they read on dark and light areas.
 * Over the ACE logo, headings and buttons the ring grows and fills → negative-mask effect.
 * Mouse devices only (no touch). Reduced motion / "Pause motion": the ring follows without lag.
 */
export default function NegativeCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [grow, setGrow] = useState(false);
  const reduced = useReducedMotionConfig();

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 450, damping: 38, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 450, damping: 38, mass: 0.5 });

  // only on devices with a real mouse
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    html.classList.add("vx-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      setGrow(!!(e.target as Element | null)?.closest?.(GROW_ON));
    };
    const leave = () => setVisible(false);
    window.addEventListener("pointermove", move, { passive: true });
    html.addEventListener("pointerleave", leave);
    return () => {
      html.classList.remove("vx-cursor");
      window.removeEventListener("pointermove", move);
      html.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <>
      <style>{HIDE_NATIVE}</style>

      {/* ring → negative mask when over logo / headings / buttons */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9998] rounded-full border-solid border-white mix-blend-difference"
        style={{
          width: SIZE,
          height: SIZE,
          marginLeft: -SIZE / 2,
          marginTop: -SIZE / 2,
          borderWidth: BORDER,
          x: reduced ? x : sx,
          y: reduced ? y : sy,
        }}
        initial={{ scale: RING, opacity: 0, backgroundColor: "rgba(255,255,255,0)" }}
        animate={{
          scale: grow ? 1 : RING,
          opacity: visible ? 1 : 0,
          backgroundColor: grow ? "rgba(255,255,255,1)" : "rgba(255,255,255,0)",
        }}
        transition={{ scale: { type: "spring", stiffness: 300, damping: 24 }, default: { duration: 0.25 } }}
      />

      {/* dot: follows the pointer exactly */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9998] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-white mix-blend-difference"
        style={{ x, y }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      />
    </>
  );
}
