import { useEffect, useRef } from "react";

// Coordinates are percentages of the visible water. Keep the central fish clear.
const bubbles = [
  [46, 26, 10],
  [47, 22, 5],
  [54, 72, 15],
  [55, 68, 6],
  [88, 17, 10],
  [94, 74, 13],
  [60, 17, 6],
  [67, 83, 8],
  [42, 78, 7],
  [96, 38, 5],
  [51, 61, 5],
  [79, 78, 5],
];
const foreground = [
  [42, 63, 31],
  [43, 57, 11],
  [65, 15, 21],
  [92, 85, 40],
  [96, 22, 17],
];

export function BubblesCanvas() {
  const water = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = water.current!;
    const viewport = el.parentElement!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      x = 0,
      y = 0;
    const hero = viewport.parentElement!;
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse" || motion.matches) return;
      const rect = viewport.getBoundingClientRect();
      x = (2 * (e.clientX - rect.left)) / rect.width - 1;
      y = Math.min(1, (2 * (e.clientY - rect.top)) / rect.height - 1);
      schedule();
    }
    function reset() {
      x = 0;
      y = 0;
      schedule();
    }
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    function update() {
      frame = 0;
      if (motion.matches) {
        el.style.removeProperty("transform");
        return;
      }
      const rect = viewport.getBoundingClientRect();
      const scroll = Math.min(1, Math.max(0, -rect.top / rect.height));
      const range = Math.min(1, rect.width / 1050);
      el.style.transform = `translate3d(${-24 * x * range}px,${(-scroll * 65 - y * 16) * range}px,0)`;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);
  return (
    <div className="water" aria-hidden="true">
      <div className="waterCamera" ref={water}>
        <div className="sunbeams" />
        {[bubbles, foreground].map((layer, k) => (
          <div key={k} className={k ? "foam near" : "foam"}>
            {layer.map(([left, top, size], i) => (
              <i
                key={i}
                style={{
                  left: left + "%",
                  top: top + "%",
                  width: `min(${size}px, ${size / 7}vw)`,
                  animationDelay: -i * 3 + "s",
                  animationDuration: 12 + (i % 5) * 2 + "s",
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
