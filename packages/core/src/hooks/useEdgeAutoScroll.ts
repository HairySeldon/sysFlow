import { useEffect, useRef } from 'react';

export interface UseEdgeAutoScrollOptions {
  containerRef: React.RefObject<HTMLDivElement | null>;
  enabled: boolean;
  pointerRef: React.RefObject<{ x: number; y: number } | null>;
  panBy: (dx: number, dy: number) => void;
  onScrollTick?: (pointer: { x: number; y: number }) => void;
  edgeThreshold?: number; // px from canvas edge
  maxSpeed?: number; // px per second at the edge
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export function useEdgeAutoScroll({
  containerRef,
  enabled,
  pointerRef,
  panBy,
  onScrollTick,
  edgeThreshold = 48,
  maxSpeed = 900,
}: UseEdgeAutoScrollOptions) {
  const onScrollTickRef = useRef(onScrollTick);
  onScrollTickRef.current = onScrollTick;

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05); // cap dt on tab switch
      lastTime = now;

      const container = containerRef.current;
      const pointer = pointerRef.current;

      if (container && pointer) {
        const rect = container.getBoundingClientRect();

        let vx = 0;
        let vy = 0;

        const distLeft = pointer.x - rect.left;
        const distRight = rect.right - pointer.x;
        const distTop = pointer.y - rect.top;
        const distBottom = rect.bottom - pointer.y;

        if (distLeft < edgeThreshold) {
          vx += clamp01(1 - distLeft / edgeThreshold);
        } else if (distRight < edgeThreshold) {
          vx -= clamp01(1 - distRight / edgeThreshold);
        }

        if (distTop < edgeThreshold) {
          vy += clamp01(1 - distTop / edgeThreshold);
        } else if (distBottom < edgeThreshold) {
          vy -= clamp01(1 - distBottom / edgeThreshold);
        }

        if (vx !== 0 || vy !== 0) {
          // Quadratic easing for fine control near threshold, fast at the edge
          const dx = Math.sign(vx) * vx * vx * maxSpeed * dt;
          const dy = Math.sign(vy) * vy * vy * maxSpeed * dt;

          panBy(dx, dy);
          onScrollTickRef.current?.(pointer);
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [enabled, containerRef, pointerRef, panBy, edgeThreshold, maxSpeed]);
}
