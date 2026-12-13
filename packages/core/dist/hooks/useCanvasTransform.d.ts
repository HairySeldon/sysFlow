import { LayoutResult } from '../layout/LayoutEngine';

export interface ViewportTransform {
    x: number;
    y: number;
    zoom: number;
}
export declare function useCanvasTransform(containerRef: React.RefObject<HTMLDivElement | null>, zoomBounds?: {
    min: number;
    max: number;
}): {
    transform: ViewportTransform;
    setTransform: (updater: ViewportTransform | ((prev: ViewportTransform) => ViewportTransform)) => void;
    panBy: (dx: number, dy: number) => void;
    screenToWorld: (screenX: number, screenY: number) => {
        x: number;
        y: number;
    };
    onWheel: (_e: React.WheelEvent) => void;
    startPan: (screenX: number, screenY: number) => void;
    updatePan: (screenX: number, screenY: number) => void;
    endPan: () => void;
    applyPinch: (worldMidX: number, worldMidY: number, screenMidX: number, screenMidY: number, targetZoom: number) => void;
    resetTransform: () => void;
    zoomIn: () => void;
    zoomOut: () => void;
    zoomToFit: (layout: LayoutResult) => void;
    isPanning: import('react').MutableRefObject<boolean>;
};
//# sourceMappingURL=useCanvasTransform.d.ts.map