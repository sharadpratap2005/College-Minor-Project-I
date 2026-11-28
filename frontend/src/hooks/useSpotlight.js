import { useEffect } from "react";

// Cards get a soft glow that follows the cursor. This only sets two CSS
// variables (--mx, --my); the visual effect lives in effects.css.
const GLOW_TARGETS = ".stat-strip, .action-tile, .resume-card, .feature, .quality-card, .repeat-item, .picker button, .user-chip, .issue";

export function useSpotlight() {
  useEffect(() => {
    const onMove = (e) => {
      const el = e.target.closest?.(GLOW_TARGETS);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
}
