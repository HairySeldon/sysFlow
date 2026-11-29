import { useState, useCallback, useRef } from 'react';
import { LayoutResult } from '../layout/LayoutEngine';

export interface ViewportTransform {
  x: number;
  y: number;
  zoom: number;
}

export function useCanvasTransform(
  containerRef: React.RefObject<HTMLDivElement | null>,
  zoomBounds = { min: 0.15, max: 3.0 }
) {
  const [transform, setTransformState] = useState<ViewportTransform>({
    x: 80,
    y: 80,
    zoom: 1,
  });
  const transformRef = useRef<ViewportTransform>(transform);
  const isPanningRef = useRef(false);
  const startPanRef = useRef({ x: 0, y: 0 });

  const setTransform = useCallback(
    (
      updater:
        | ViewportTransform
        | ((prev: ViewportTransform) => ViewportTransform)
    ) => {
      const next =
        typeof updater === 'function' ? updater(transformRef.current) : updater;
      transformRef.current = next;
      setTransformState(next);
    },
    []
  );

  const panBy = useCallback(
    (dx: number, dy: number) => {
      if (dx === 0 && dy === 0) return;
      setTransform((prev) => ({
        ...prev,
        x: prev.x + dx,
        y: prev.y + dy,
      }));
    },
    [setTransform]
  );

  const screenToWorld = useCallback(
    (screenX: number, screenY: number): { x: number; y: number } => {
      if (!containerRef.current) return { x: screenX, y: screenY };
      const rect = containerRef.current.getBoundingClientRect();
      const t = transformRef.current;
      return {
        x: (screenX - rect.left - t.x) / t.zoom,
        y: (screenY - rect.top - t.y) / t.zoom,
      };
    },
    [containerRef]
  );

  const zoomToFit = useCallback(
    (layout: LayoutResult) => {
      if (!containerRef.current) return;

      const allItems = [
        ...Object.values(layout.nodes),
        ...Object.values(layout.containers),
      ];

      if (allItems.length === 0) {
        setTransform({ x: 80, y: 80, zoom: 1 });
        return;
      }

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const item of allItems) {
        minX = Math.min(minX, item.x);
        minY = Math.min(minY, item.y);
        maxX = Math.max(maxX, item.x + item.width);
        maxY = Math.max(maxY, item.y + item.height);
      }

      const rect = containerRef.current.getBoundingClientRect();
      const padding = 80;
      const graphWidth = Math.max(maxX - minX, 100);
      const graphHeight = Math.max(maxY - minY, 100);

      const scaleX = (rect.width - padding * 2) / graphWidth;
      const scaleY = (rect.height - padding * 2) / graphHeight;
      const fitZoom = Math.min(
        Math.max(Math.min(scaleX, scaleY), zoomBounds.min),
        Math.min(zoomBounds.max, 1.25)
      );

      const targetX = (rect.width - graphWidth * fitZoom) / 2 - minX * fitZoom;
      const targetY = (rect.height - graphHeight * fitZoom) / 2 - minY * fitZoom;

      setTransform({
        x: targetX,
        y: targetY,
        zoom: fitZoom,
      });
    },
    [containerRef, zoomBounds, setTransform]
  );

  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      if (!containerRef.current) return;

      if (e.ctrlKey || e.metaKey) {
        const rect = containerRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const t = transformRef.current;

        const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
        const newZoom = Math.min(
          Math.max(t.zoom * zoomFactor, zoomBounds.min),
          zoomBounds.max
        );

        const newX = mouseX - (mouseX - t.x) * (newZoom / t.zoom);
        const newY = mouseY - (mouseY - t.y) * (newZoom / t.zoom);

        setTransform({ x: newX, y: newY, zoom: newZoom });
      } else {
        setTransform((prev) => ({
          ...prev,
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY,
        }));
      }
    },
    [zoomBounds, containerRef, setTransform]
  );

  const startPan = useCallback((screenX: number, screenY: number) => {
    isPanningRef.current = true;
    const t = transformRef.current;
    startPanRef.current = { x: screenX - t.x, y: screenY - t.y };
  }, []);

  const updatePan = useCallback(
    (screenX: number, screenY: number) => {
      if (!isPanningRef.current) return;
      setTransform((prev) => ({
        ...prev,
        x: screenX - startPanRef.current.x,
        y: screenY - startPanRef.current.y,
      }));
    },
    [setTransform]
  );

  const endPan = useCallback(() => {
    isPanningRef.current = false;
  }, []);

  const resetTransform = useCallback(() => {
    setTransform({ x: 80, y: 80, zoom: 1 });
  }, [setTransform]);

  const zoomIn = useCallback(() => {
    setTransform((prev) => ({
      ...prev,
      zoom: Math.min(prev.zoom * 1.2, zoomBounds.max),
    }));
  }, [zoomBounds, setTransform]);

  const zoomOut = useCallback(() => {
    setTransform((prev) => ({
      ...prev,
      zoom: Math.max(prev.zoom / 1.2, zoomBounds.min),
    }));
  }, [zoomBounds, setTransform]);

  return {
    transform,
    setTransform,
    panBy,
    screenToWorld,
    onWheel,
    startPan,
    updatePan,
    endPan,
    resetTransform,
    zoomIn,
    zoomOut,
    zoomToFit,
    isPanning: isPanningRef,
  };
}
