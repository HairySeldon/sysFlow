// packages/core/src/strategies/EdgeRewireStrategy.ts

import { InteractionStrategy, DragContext } from './InteractionStrategy';
import { GraphAction, NodeEntity, ContainerEntity } from '../models';

export class EdgeRewireStrategy implements InteractionStrategy {
  private readonly dragOffThreshold = 60;

  public canDrag(): boolean {
    return true;
  }

  public onDragMove(context: DragContext): { x: number; y: number } | null {
    return context.cursorWorld;
  }

  public onDragEnd(context: DragContext): GraphAction | null {
    const {
      draggedEntity,
      selectedEntities,
      hoveredEdge,
      hoveredEntity,
      cursorWorld,
      startWorldPos,
      graph,
    } = context;

    const entities =
      selectedEntities && selectedEntities.length > 1
        ? selectedEntities
        : [draggedEntity];
    const isMulti = entities.length > 1;

    const dragDist = Math.hypot(
      cursorWorld.x - startWorldPos.x,
      cursorWorld.y - startWorldPos.y
    );

    // 1. Reparenting: Dropped explicitly onto another container
    if (hoveredEntity && graph.containers[hoveredEntity.id]) {
      const reparentIds = entities
        .filter((e) => e.id !== hoveredEntity.id && e.parentId !== hoveredEntity.id)
        .map((e) => e.id);

      if (reparentIds.length === 0) return null;

      if (isMulti) {
        return {
          type: 'ENTITIES_REPARENT',
          payload: {
            entityIds: reparentIds,
            newParentId: hoveredEntity.id,
          },
        };
      }

      return {
        type: 'ENTITY_REPARENT',
        payload: {
          entityId: reparentIds[0],
          newParentId: hoveredEntity.id,
        },
      };
    }

    // 2. Drag Off Edge / Unparent: Dropped onto empty canvas away from original position
    if (!hoveredEntity && !hoveredEdge) {
      if (isMulti) {
        if (dragDist >= this.dragOffThreshold) {
          const unparentIds = entities
            .filter((e) => e.parentId !== null && e.parentId !== undefined)
            .map((e) => e.id);

          if (unparentIds.length > 0) {
            return {
              type: 'ENTITIES_REPARENT',
              payload: {
                entityIds: unparentIds,
                newParentId: null,
              },
            };
          }
        }
        return null;
      }

      const incomingEdges = Object.values(graph.edges).filter(
        (e) => e.targetId === draggedEntity.id
      );
      const outgoingEdges = Object.values(graph.edges).filter(
        (e) => e.sourceId === draggedEntity.id
      );

      // Check if candidate for extraction: exactly 1 in and 1 out edge, connecting distinct nodes
      if (
        incomingEdges.length === 1 &&
        outgoingEdges.length === 1 &&
        incomingEdges[0].sourceId !== outgoingEdges[0].targetId
      ) {
        if (
           graph.nodes[draggedEntity.id] &&
           incomingEdges.length === 1 &&
           outgoingEdges.length === 1 &&
           incomingEdges[0].sourceId !== outgoingEdges[0].targetId
         ) {
          return {
            type: 'NODE_EXTRACT',
            payload: {
              nodeId: draggedEntity.id,
              incomingEdgeId: incomingEdges[0].id,
              outgoingEdgeId: outgoingEdges[0].id,
            },
          };
        }
      }

      // Only unparent if explicitly dragged past dragOffThreshold
      if (
        dragDist >= this.dragOffThreshold &&
        draggedEntity.parentId !== null &&
        draggedEntity.parentId !== undefined
      ) {
        return {
          type: 'ENTITY_REPARENT',
          payload: {
            entityId: draggedEntity.id,
            newParentId: null,
          },
        };
      }

      return null;
    }

   // Edge rewiring only applies to single-node drags (never containers)
   if (isMulti || !graph.nodes[draggedEntity.id] || dragDist <= 4) {
     return null;
   }

    const findTargetPort = (entity: NodeEntity | ContainerEntity): string => {
      const node = graph.nodes[entity.id] || (entity as NodeEntity);
      if (!node.ports || node.ports.length === 0) return '';

      const incomingEdge = Object.values(graph.edges).find((e) => e.targetId === entity.id);
      if (incomingEdge) {
        const matchingPort = node.ports.find((p) => p.id === incomingEdge.targetPortId);
        if (matchingPort) return matchingPort.id;
      }

      const sourcePortIds = new Set(
        Object.values(graph.edges)
          .filter((e) => e.sourceId === entity.id)
          .map((e) => e.sourcePortId)
      );
      const availableTargetPort = node.ports.find((p) => !sourcePortIds.has(p.id));
      return availableTargetPort ? availableTargetPort.id : node.ports[0].id;
    };

    // 3. Edge Rewire: Spliced directly into hovered edge
    if (hoveredEdge) {
      if (hoveredEdge.sourceId === draggedEntity.id || hoveredEdge.targetId === draggedEntity.id) {
        return null;
      }

      return {
        type: 'EDGE_REWIRE',
        payload: {
          edgeId: hoveredEdge.id,
          newSourceId: hoveredEdge.sourceId,
          newTargetId: draggedEntity.id,
          newTargetPortId: findTargetPort(draggedEntity),
        },
      };
    }

    // 4. Edge Rewire: Reorder when dropped over an adjacent node
    if (hoveredEntity && hoveredEntity.id !== draggedEntity.id && graph.nodes[hoveredEntity.id]) {
      const incomingEdge = Object.values(graph.edges).find(
        (e) => e.targetId === hoveredEntity.id && e.sourceId !== draggedEntity.id
      );

      if (incomingEdge) {
        return {
          type: 'EDGE_REWIRE',
          payload: {
            edgeId: incomingEdge.id,
            newSourceId: incomingEdge.sourceId,
            newTargetId: draggedEntity.id,
            newTargetPortId: findTargetPort(draggedEntity),
          },
        };
      }
    }

    return null;
  }
}
