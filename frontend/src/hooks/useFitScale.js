import { useEffect, useRef, useState } from "react";

// Returns a ref for a container and the scale that makes an A4 sheet
// (210mm, about 794px) fit inside that container's width.
const A4_WIDTH_PX = 794;

export function useFitScale(maxScale = 1) {
  const ref = useRef(null);
  const [scale, setScale] = useState(0.7);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setScale(Math.min(maxScale, Math.max(0.3, (el.clientWidth - 2) / A4_WIDTH_PX)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [maxScale]);

  return [ref, scale];
}
