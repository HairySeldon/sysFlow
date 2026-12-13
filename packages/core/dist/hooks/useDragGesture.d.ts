import { ID, NodeEntity, ContainerEntity, LogicalGraph, GraphAction, LayoutDirection, ComputePortOptions } from '../models';
import { InteractionStrategy } from '../strategies/InteractionStrategy';
import { LayoutResult } from '../layout/LayoutEngine';

export declare function useDragGesture(graph: LogicalGraph, layout: LayoutResult, strategy: InteractionStrategy, screenToWorld: (x: number, y: number) => {
    x: number;
    y: number;
}, onChange: (action: GraphAction) => void, selectedIds?: ID[], direction?: LayoutDirection, portOptions?: ComputePortOptions): {
    dragState: {
        draggedEntity: NodeEntity | ContainerEntity;
        draggedEntities: (NodeEntity | ContainerEntity)[];
        ghostPosition: {
            x: number;
            y: number;
        };
        startPosition: {
            x: number;
            y: number;
        };
    } | null;
    hoveredContainerId: string | null;
    handlePointerDown: (entity: NodeEntity | ContainerEntity, e: React.PointerEvent) => void;
    handlePointerMove: (e: React.PointerEvent) => void;
    handlePointerUp: (e: React.PointerEvent) => void;
    updateDragAtScreenPos: (clientX: number, clientY: number) => void;
    consumeSuppressClick: () => boolean;
};
//# sourceMappingURL=useDragGesture.d.ts.map