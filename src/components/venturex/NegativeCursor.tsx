import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotionConfig, useSpring } from "framer-motion";

/** Elements that make the circle grow: the ACE logo, headings and buttons / links. */
const GROW_ON = "img[src$='ace_logo.png'], h1, h2, a, button, [role='button']";
const SIZE = 120; // grown size (px)
const REST = 0.2; // shrinks to this while fading out

/**
 * Negative-mask cursor: a white circle with mix-blend-mode "difference" follows the mouse,
 * so everything under it is shown inverted. Only appears over the ACE logo, headings and buttons / links;
 * hidden the rest of the time.
 * Mouse devices only (no touch). The native cursor stays visible, so clicking and typing are unchanged.
 * Reduced motion / "Pause motion": follows the pointer directly (no spring lag).
 */
export default function NegativeCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(false);
  const reduced = useReducedMotionConfig();

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });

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
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      setHover(!!(e.target as Element | null)?.closest?.(GROW_ON));
    };
    const leave = () => setVisible(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[9998] rounded-full bg-white mix-blend-difference"
      style={{
        width: SIZE,
        height: SIZE,
        marginLeft: -SIZE / 2,
        marginTop: -SIZE / 2,
        x: reduced ? x : sx,
        y: reduced ? y : sy,
      }}
      initial={{ scale: REST, opacity: 0 }}
      animate={{ scale: hover ? 1 : REST, opacity: visible && hover ? 1 : 0 }}
      transition={{ scale: { type: "spring", stiffness: 300, damping: 22 }, opacity: { duration: 0.2 } }}
    />
  );
}
