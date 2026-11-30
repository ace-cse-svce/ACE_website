import { useEffect, useState } from "react";
import { motion, useMotionValue } from "framer-motion";

/** Elements that turn the ring into the negative mask: the ACE logo and headings only (not buttons). */
const GROW_ON = "img[src$='ace_logo.png'], h1, h2";
/** Clickable things: the ring tightens and glows gold. */
const LINK_ON = "a, button, [role='button'], label, summary";
const SIZE = 120; // ring size when grown (px)
const RING = 36 / SIZE; // resting ring ≈ 36px
const BORDER = 1.5 / RING; // so the resting ring's line renders ~1.5px after scaling

/** Hide the native arrow on this page (mouse only); text fields keep their I-beam. */
const HIDE_NATIVE = `
html.vx-cursor, html.vx-cursor * { cursor: none !important; }
html.vx-cursor input, html.vx-cursor textarea, html.vx-cursor select { cursor: text !important; }
`;

/**
 * Custom cursor: a gold dot locked to the pointer + a gold ring, both locked to the pointer.
 * Over links/buttons the ring grows a little and glows gold; pressing squashes it.
 * Over the ACE logo and headings the ring grows, fills white with mix-blend "difference" → negative-mask effect.
 * Mouse devices only (no touch).
 */
export default function NegativeCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [grow, setGrow] = useState(false);
  const [link, setLink] = useState(false);
  const [down, setDown] = useState(false);

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);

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
      const t = e.target as Element | null;
      setGrow(!!t?.closest?.(GROW_ON));
      setLink(!!t?.closest?.(LINK_ON));
    };
    const leave = () => setVisible(false);
    const press = () => setDown(true);
    const release = () => setDown(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    html.addEventListener("pointerleave", leave);
    return () => {
      html.classList.remove("vx-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      html.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <>
      <style>{HIDE_NATIVE}</style>

      {/* ring: gold outline locked to the pointer; negative mask over logo / headings; gold glow over clickables */}
      <motion.div
        aria-hidden
        className={`pointer-events-none fixed left-0 top-0 z-[9998] rounded-full border-solid ${grow ? "mix-blend-difference" : ""}`}
        style={{
          width: SIZE,
          height: SIZE,
          marginLeft: -SIZE / 2,
          marginTop: -SIZE / 2,
          borderWidth: BORDER,
          x,
          y,
        }}
        initial={{ scale: RING, opacity: 0 }}
        animate={{
          scale: (grow ? 1 : link ? RING * 1.5 : RING) * (down ? 0.8 : 1),
          opacity: visible ? 1 : 0,
          borderColor: grow ? "rgba(255,255,255,1)" : "rgba(255,199,44,0.9)",
          backgroundColor: grow ? "rgba(255,255,255,1)" : link ? "rgba(255,199,44,0.18)" : "rgba(255,199,44,0)",
          boxShadow: link && !grow ? "0 0 24px rgba(255,199,44,0.45)" : "0 0 0px rgba(255,199,44,0)",
        }}
        transition={{ scale: { type: "spring", stiffness: 420, damping: 26 }, default: { duration: 0.2 } }}
      />

      {/* dot: gold, locked to the pointer; hides inside the filled negative ring */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[9999] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-[#FFC72C]"
        style={{ x, y }}
        animate={{ opacity: visible && !grow ? 1 : 0, scale: down ? 1.8 : link ? 0 : 1 }}
        transition={{ duration: 0.15 }}
      />
    </>
  );
}
