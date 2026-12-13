import { useState, useRef, useCallback } from 'react';
import {
  ID,
  NodeEntity,
  ContainerEntity,
  EdgeEntity,
  LogicalGraph,
  GraphAction,
  LayoutDirection,
  ComputePortOptions,
  computeEntityPortLocations,
} from '../models';
import { InteractionStrategy } from '../strategies/InteractionStrategy';
import { LayoutResult } from '../layout/LayoutEngine';

export function useDragGesture(
  graph: LogicalGraph,
  layout: LayoutResult,
  strategy: InteractionStrategy,
  screenToWorld: (x: number, y: number) => { x: number; y: number },
  onChange: (action: GraphAction) => void,
  selectedIds: ID[] = [],
  direction: LayoutDirection = 'LR',
  portOptions?: ComputePortOptions
) {
  const [dragState, setDragState] = useState<{
    draggedEntity: NodeEntity | ContainerEntity;
    draggedEntities: (NodeEntity | ContainerEntity)[];
    ghostPosition: { x: number; y: number };
    startPosition: { x: number; y: number };
  } | null>(null);

  const dragStateRef = useRef(dragState);
  dragStateRef.current = dragState;

  const startScreenPosRef = useRef<{ x: number; y: number } | null>(null);
  const didDragMoveRef = useRef(false);
  const suppressNextClickRef = useRef(false);

  const [hoveredContainerId, setHoveredContainerId] = useState<string | null>(null);
  const activeHoveredEntity = useRef<NodeEntity | ContainerEntity | null>(null);
  const activeHoveredEdge = useRef<EdgeEntity | null>(null);

  // Geometric hit-test to find target node or container under cursor
  const findEntityAtWorld = useCallback(
    (worldPos: { x: number; y: number }, draggedId: string) => {
      // 1. Check nodes first (nodes sit visually above containers)
      for (const [nId, nLayout] of Object.entries(layout.nodes)) {
        if (nId === draggedId) continue;
        if (
          worldPos.x >= nLayout.x &&
          worldPos.x <= nLayout.x + nLayout.width &&
          worldPos.y >= nLayout.y &&
          worldPos.y <= nLayout.y + nLayout.height
        ) {
          return graph.nodes[nId] || null;
        }
      }

      // 2. Check containers (choose deepest/innermost match)
      let matchedContainer: ContainerEntity | null = null;
      let minArea = Infinity;

      const isDescendantContainer = (candidateId: string, ancestorId: string): boolean => {
        let curr: string | null | undefined = graph.containers[candidateId]?.parentId;
        const visited = new Set<string>();
        while (curr) {
          if (curr === ancestorId) return true;
          if (visited.has(curr)) return true;
          visited.add(curr);
          curr = graph.containers[curr]?.parentId;
        }
        return false;
      };

      for (const [cId, cLayout] of Object.entries(layout.containers)) {
        if (cId === draggedId) continue;
        if (graph.containers[draggedId] && isDescendantContainer(cId, draggedId)) continue;
        if (
          worldPos.x >= cLayout.x &&
          worldPos.x <= cLayout.x + cLayout.width &&
          worldPos.y >= cLayout.y &&
          worldPos.y <= cLayout.y + cLayout.height
        ) {
          const area = cLayout.width * cLayout.height;
          if (area < minArea) {
            minArea = area;
            matchedContainer = graph.containers[cId] || null;
          }
        }
      }

      return matchedContainer;
    },
    [layout, graph]
  );

  // Geometric edge distance check
  const findEdgeNearWorld = useCallback(
    (worldPos: { x: number; y: number }, draggedId: string) => {
      // Containers cannot be spliced onto edges
      if (graph.containers[draggedId]) return null;

      let closestEdge: EdgeEntity | null = null;
      let minDistance = 45;

      const getEndpoint = (entityId: ID, portId: ID) => {
        const node = graph.nodes[entityId];
        const nLayout = layout.nodes[entityId];
        if (node && nLayout) {
          const locs = computeEntityPortLocations(
            node,
            nLayout,
            direction,
            graph.edges,
            portOptions
          );
          const loc = locs.get(portId);
          if (loc) return { x: loc.worldX, y: loc.worldY };
          return { x: nLayout.x + nLayout.width / 2, y: nLayout.y + nLayout.height / 2 };
        }
        const cLayout = layout.containers[entityId];
        if (cLayout) {
          return { x: cLayout.x + cLayout.width / 2, y: cLayout.y + cLayout.height / 2 };
        }
        return null;
      };

      for (const edge of Object.values(graph.edges)) {
        if (edge.sourceId === draggedId || edge.targetId === draggedId) continue;

        const p0 = getEndpoint(edge.sourceId, edge.sourcePortId);
        const p1 = getEndpoint(edge.targetId, edge.targetPortId);
        if (!p0 || !p1) continue;

        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const lenSq = dx * dx + dy * dy;
        const t =
          lenSq === 0
            ? 0
            : Math.max(
                0,
                Math.min(1, ((worldPos.x - p0.x) * dx + (worldPos.y - p0.y) * dy) / lenSq)
              );
        const projX = p0.x + t * dx;
        const projY = p0.y + t * dy;

        const dist = Math.hypot(worldPos.x - projX, worldPos.y - projY);
        if (dist < minDistance) {
          minDistance = dist;
          closestEdge = edge;
        }
      }

      return closestEdge;
    },
    [layout, graph, direction, portOptions]
  );

  const handlePointerDown = useCallback(
    (entity: NodeEntity | ContainerEntity, e: React.PointerEvent) => {
      e.stopPropagation();

      if (strategy.canDrag && !strategy.canDrag(entity, graph)) {
        return;
      }

      const isMulti = selectedIds.length > 1 && selectedIds.includes(entity.id);
      const draggedEntities = isMulti
        ? selectedIds
            .map((id): NodeEntity | ContainerEntity | undefined =>
              graph.nodes[id] ?? graph.containers[id]
            )
            .filter((ent): ent is NodeEntity | ContainerEntity => Boolean(ent))
        : [entity];

      startScreenPosRef.current = { x: e.clientX, y: e.clientY };
      didDragMoveRef.current = false;
      suppressNextClickRef.current = false;

      const worldPos = screenToWorld(e.clientX, e.clientY);
      setDragState({
        draggedEntity: entity,
        draggedEntities: draggedEntities.length > 0 ? draggedEntities : [entity],
        ghostPosition: worldPos,
        startPosition: worldPos,
      });
    },
    [graph, strategy, screenToWorld, selectedIds]
  );

  const updateDragAtScreenPos = useCallback(
    (clientX: number, clientY: number) => {
      const currentDrag = dragStateRef.current;
      if (!currentDrag) return;

      if (!didDragMoveRef.current && startScreenPosRef.current) {
        const screenDist = Math.hypot(
          clientX - startScreenPosRef.current.x,
          clientY - startScreenPosRef.current.y
        );
        if (screenDist > 4) {
          didDragMoveRef.current = true;
        }
      }

      const cursorWorld = screenToWorld(clientX, clientY);
      const hoveredEntity = findEntityAtWorld(
        cursorWorld,
        currentDrag.draggedEntity.id
      );
      const hoveredEdge = findEdgeNearWorld(
        cursorWorld,
        currentDrag.draggedEntity.id
      );

      activeHoveredEntity.current = hoveredEntity;
      activeHoveredEdge.current = hoveredEdge;

      if (hoveredEntity && graph.containers[hoveredEntity.id]) {
        setHoveredContainerId(hoveredEntity.id);
      } else {
        setHoveredContainerId(null);
      }

      const ghostPos = strategy.onDragMove
        ? strategy.onDragMove({
            draggedEntity: currentDrag.draggedEntity,
            selectedEntities: currentDrag.draggedEntities,
            cursorWorld,
            startWorldPos: currentDrag.startPosition,
            hoveredEntity,
            hoveredEdge,
            graph,
            layout,
          })
        : cursorWorld;

      if (ghostPos) {
        setDragState((prev) => (prev ? { ...prev, ghostPosition: ghostPos } : null));
      }
    },
    [screenToWorld, strategy, graph, layout, findEntityAtWorld, findEdgeNearWorld]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      updateDragAtScreenPos(e.clientX, e.clientY);
    },
    [updateDragAtScreenPos]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      const currentDrag = dragStateRef.current;
      if (!currentDrag) return;

      const didMove = didDragMoveRef.current;
      if (didMove) {
        suppressNextClickRef.current = true;
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 0);
      }
      startScreenPosRef.current = null;
      didDragMoveRef.current = false;

      // A click without drag movement should not trigger drag-end actions (e.g. rewire/reparent)
      if (!didMove) {
        setDragState(null);
        setHoveredContainerId(null);
        activeHoveredEntity.current = null;
        activeHoveredEdge.current = null;
        return;
      }

      const cursorWorld = screenToWorld(e.clientX, e.clientY);
      const hoveredEntity = findEntityAtWorld(cursorWorld, currentDrag.draggedEntity.id);
      const hoveredEdge = findEdgeNearWorld(cursorWorld, currentDrag.draggedEntity.id);

      const action = strategy.onDragEnd({
        draggedEntity: currentDrag.draggedEntity,
        selectedEntities: currentDrag.draggedEntities,
        cursorWorld,
        startWorldPos: currentDrag.startPosition,
        hoveredEntity,
        hoveredEdge,
        graph,
        layout,
      });

      try {
        if (action) {
          onChange(action);
        }
      } finally {
        setDragState(null);
        setHoveredContainerId(null);
        activeHoveredEntity.current = null;
        activeHoveredEdge.current = null;
      }
    },
    [screenToWorld, strategy, graph, layout, findEntityAtWorld, findEdgeNearWorld, onChange]
  );

  const consumeSuppressClick = useCallback(() => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return true;
    }
    return false;
  }, []);

  return {
    dragState,
    hoveredContainerId,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    updateDragAtScreenPos,
    consumeSuppressClick,
  };
}
