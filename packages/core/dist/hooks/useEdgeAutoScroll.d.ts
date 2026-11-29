export interface UseEdgeAutoScrollOptions {
    containerRef: React.RefObject<HTMLDivElement | null>;
    enabled: boolean;
    pointerRef: React.RefObject<{
        x: number;
        y: number;
    } | null>;
    panBy: (dx: number, dy: number) => void;
    onScrollTick?: (pointer: {
        x: number;
        y: number;
    }) => void;
    edgeThreshold?: number;
    maxSpeed?: number;
}
export declare function useEdgeAutoScroll({ containerRef, enabled, pointerRef, panBy, onScrollTick, edgeThreshold, maxSpeed, }: UseEdgeAutoScrollOptions): void;
//# sourceMappingURL=useEdgeAutoScroll.d.ts.map