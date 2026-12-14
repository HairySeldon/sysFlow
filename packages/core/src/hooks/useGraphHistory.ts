// packages/core/src/hooks/useGraphHistory.ts

import { useState, useCallback, useRef } from 'react';
import {
  LogicalGraph,
  ID,
  NodeEntity,
  ContainerEntity,
  EdgeEntity,
  GraphAction,
  pruneDanglingEdges,
} from '../models';

export interface GraphClipboardState {
  nodes: NodeEntity[];
  containers: ContainerEntity[];
  edges: EdgeEntity[];
  isCut: boolean;
}

interface HistoryState {
  history: LogicalGraph[];
  index: number;
}

export interface CreateNodeContext {
  sourceNode?: NodeEntity;
  edge?: EdgeEntity;
  direction?: 'LR' | 'TB' | 'RL' | 'BT';
  position?: 'top' | 'bottom' | 'left' | 'right';
  suggestedType?: string;
}

export interface GraphMutationDiff {
  createdNodes: NodeEntity[];
  updatedNodes: NodeEntity[];
  deletedNodes: ID[];
  createdContainers?: ContainerEntity[];
  updatedContainers?: ContainerEntity[];
  deletedContainers: ID[];
  createdEdges: EdgeEntity[];
  deletedEdges: EdgeEntity[];
}

export interface CanConnectContext {
  ignoredEdgeIds?: ID[];
  actionType?:
    | 'EDGE_CREATE'
    | 'EDGE_REWIRE'
    | 'EDGE_SPLIT_INSERT_NODE'
    | 'NODE_EXTRACT'
    | 'NODE_ADD_CONNECTED';
}

export interface GraphHistoryOptions {
  createNodeEntity?: (context: CreateNodeContext) => Partial<NodeEntity>;
  canConnect?: (
    sourceId: ID,
    targetId: ID,
    sourcePortId?: ID,
    targetPortId?: ID,
    context?: CanConnectContext
  ) => boolean;
  canDelete?: (entityIds: ID[]) => ID[] | boolean;
  onMutate?: (diff: GraphMutationDiff) => void;
}

function computeGraphDiff(
  prev: LogicalGraph,
  next: LogicalGraph
): GraphMutationDiff {
  const createdNodes: NodeEntity[] = [];
  const updatedNodes: NodeEntity[] = [];
  const deletedNodes: ID[] = [];

  const createdContainers: ContainerEntity[] = [];
  const updatedContainers: ContainerEntity[] = [];
  const deletedContainers: ID[] = [];

  const createdEdges: EdgeEntity[] = [];
  const deletedEdges: EdgeEntity[] = [];

  // Nodes diff
  for (const [id, node] of Object.entries(next.nodes)) {
    if (!prev.nodes[id]) {
      createdNodes.push(node);
    } else if (prev.nodes[id] !== node) {
      updatedNodes.push(node);
    }
  }
  for (const id of Object.keys(prev.nodes)) {
    if (!next.nodes[id]) {
      deletedNodes.push(id);
    }
  }

  // Containers diff
  for (const [id, container] of Object.entries(next.containers)) {
    if (!prev.containers[id]) {
      createdContainers.push(container);
    } else if (prev.containers[id] !== container) {
      updatedContainers.push(container);
    }
  }
  for (const id of Object.keys(prev.containers)) {
    if (!next.containers[id]) {
      deletedContainers.push(id);
    }
  }

  // Edges diff
  for (const [id, edge] of Object.entries(next.edges)) {
    if (!prev.edges[id]) {
      createdEdges.push(edge);
    }
  }
  for (const [id, edge] of Object.entries(prev.edges)) {
    if (!next.edges[id]) {
      deletedEdges.push(edge);
    }
  }

  return {
    createdNodes,
    updatedNodes,
    deletedNodes,
    createdContainers,
    updatedContainers,
    deletedContainers,
    createdEdges,
    deletedEdges,
  };
}

function hasDiff(diff: GraphMutationDiff): boolean {
  return (
    diff.createdNodes.length > 0 ||
    diff.updatedNodes.length > 0 ||
    diff.deletedNodes.length > 0 ||
    (diff.deletedContainers && diff.deletedContainers.length > 0) ||
    diff.createdEdges.length > 0 ||
    diff.deletedEdges.length > 0
  );
}

export function useGraphHistory(
  initialGraph: LogicalGraph,
  options?: GraphHistoryOptions
) {
  const [state, setState] = useState<HistoryState>({
    history: [initialGraph],
    index: 0,
  });
  const [clipboard, setClipboard] = useState<GraphClipboardState | null>(null);

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const currentGraph = state.history[state.index] ?? state.history[0] ?? initialGraph;

  // Atomically append a new state and emit mutation diff
  const pushState = useCallback((next: LogicalGraph) => {
    const cleanGraph = pruneDanglingEdges(next);

    if (optionsRef.current?.onMutate) {
      const diff = computeGraphDiff(currentGraph, cleanGraph);
      if (hasDiff(diff)) {
        optionsRef.current.onMutate(diff);
      }
    }

    setState((prev) => {
      const trimmed = prev.history.slice(0, prev.index + 1);
      return {
        history: [...trimmed, cleanGraph],
        index: trimmed.length,
      };
    });
  }, [currentGraph]);

  // Set/reset graph directly without pushing duplicate history entries or emitting mutations
  const setGraphDirect = useCallback((next: LogicalGraph) => {
    const cleanGraph = pruneDanglingEdges(next);
    setState({
      history: [cleanGraph],
      index: 0,
    });
  }, []);

  const undo = useCallback(() => {
    setState((prev) => ({
      ...prev,
      index: Math.max(0, prev.index - 1),
    }));
  }, []);

  const redo = useCallback(() => {
    setState((prev) => ({
      ...prev,
      index: Math.min(prev.history.length - 1, prev.index + 1),
    }));
  }, []);

  // deleteSelection declared before applyAction so it can be called safely
  const deleteSelection = useCallback(
    (selectedIds: ID[]) => {
      if (!selectedIds || selectedIds.length === 0) return;

      let safeIds = selectedIds;
      if (optionsRef.current?.canDelete) {
        const allowed = optionsRef.current.canDelete(selectedIds);
        if (typeof allowed === 'boolean') {
          if (!allowed) return;
        } else if (Array.isArray(allowed)) {
          safeIds = allowed;
        }
      }

      if (safeIds.length === 0) return;

      const nextNodes = { ...currentGraph.nodes };
      const nextContainers = { ...currentGraph.containers };
      const nextEdges = { ...currentGraph.edges };

      for (const id of safeIds) {
        delete nextNodes[id];
        delete nextContainers[id];
        delete nextEdges[id];
      }

      pushState({
        ...currentGraph,
        nodes: nextNodes,
        containers: nextContainers,
        edges: nextEdges,
      });
    },
    [currentGraph, pushState]
  );

  const generateUUID = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  const applyAction = useCallback(
    (action: GraphAction) => {
      const prev = currentGraph;
      const opts = optionsRef.current;

      if (action.type === 'ENTITY_REPARENT') {
        const { entityId, newParentId } = action.payload;
        const next: LogicalGraph = {
          ...prev,
          nodes: { ...prev.nodes },
          containers: { ...prev.containers },
        };
        if (next.nodes[entityId]) {
          next.nodes[entityId] = { ...next.nodes[entityId], parentId: newParentId };
        } else if (next.containers[entityId]) {
          next.containers[entityId] = { ...next.containers[entityId], parentId: newParentId };
        }
        pushState(next);
      } else if (action.type === 'ENTITIES_REPARENT') {
        const { entityIds, newParentId } = action.payload;
        if (!entityIds || entityIds.length === 0) return;

        const nextNodes = { ...prev.nodes };
        const nextContainers = { ...prev.containers };
        let changed = false;

        for (const entityId of entityIds) {
          if (nextNodes[entityId] && nextNodes[entityId].parentId !== newParentId) {
            nextNodes[entityId] = { ...nextNodes[entityId], parentId: newParentId };
            changed = true;
          } else if (
            nextContainers[entityId] &&
            nextContainers[entityId].parentId !== newParentId
          ) {
            nextContainers[entityId] = {
              ...nextContainers[entityId],
              parentId: newParentId,
            };
            changed = true;
          }
        }

        if (changed) {
          pushState({
            ...prev,
            nodes: nextNodes,
            containers: nextContainers,
          });
        }
      } else if (action.type === 'EDGE_SPLIT_INSERT_NODE') {
        const { edge, direction, suggestedNewNodeId, suggestedNewEdge1Id, suggestedNewEdge2Id } =
          action.payload;
        const oldEdge = prev.edges[edge.id];
        if (!oldEdge) return;

        const sourceNode = prev.nodes[oldEdge.sourceId];

        // Guardrail: cycle check before splitting
        if (opts?.canConnect) {
          if (
            !opts.canConnect(oldEdge.sourceId, suggestedNewNodeId) ||
            !opts.canConnect(suggestedNewNodeId, oldEdge.targetId)
          ) {
            return;
          }
        }

        const isBT = direction === 'BT';
        const isTB = direction === 'TB';
        const fallbackInPortId = `p_in_${Date.now()}`;
        const fallbackOutPortId = `p_out_${Date.now() + 1}`;

        let inSide: 'top' | 'bottom' | 'left' | 'right' = 'left';
        let outSide: 'top' | 'bottom' | 'left' | 'right' = 'right';

        if (isBT) {
          inSide = 'bottom';
          outSide = 'top';
        } else if (isTB) {
          inSide = 'top';
          outSide = 'bottom';
        } else if (direction === 'RL') {
          inSide = 'right';
          outSide = 'left';
        }

        const customProps = opts?.createNodeEntity?.({
          edge: oldEdge,
          direction,
          suggestedType: sourceNode?.type || 'FlowTask',
        });

        const newNode: NodeEntity = {
          id: customProps?.id || suggestedNewNodeId,
          label: customProps?.label || `Node ${Object.keys(prev.nodes).length + 1}`,
          type: customProps?.type || sourceNode?.type || 'FlowTask',
          parentId: customProps?.parentId ?? sourceNode?.parentId ?? null,
          ports: customProps?.ports || [
            { id: fallbackInPortId, label: 'in', side: inSide },
            { id: fallbackOutPortId, label: 'out', side: outSide },
          ],
          data: customProps?.data || {},
          ...customProps,
        };

        // Resolve ports from the actual instantiated newNode
        const resolvedInPort =
          newNode.ports.find((p) => p.label.toLowerCase().includes('in')) ||
          newNode.ports.find((p) => p.side === (isBT ? 'bottom' : 'top')) ||
          newNode.ports[0];

        const resolvedOutPort =
          newNode.ports.find((p) => p.label.toLowerCase().includes('out')) ||
          newNode.ports.find((p) => p.side === (isBT ? 'top' : 'bottom')) ||
          newNode.ports[newNode.ports.length - 1];

        const inPortId = resolvedInPort ? resolvedInPort.id : fallbackInPortId;
        const outPortId = resolvedOutPort ? resolvedOutPort.id : fallbackOutPortId;

        // Bottom/Incoming Edge: oldSource -> newNode
        const edge1: EdgeEntity = {
          id: suggestedNewEdge1Id,
          sourceId: oldEdge.sourceId,
          sourcePortId: oldEdge.sourcePortId,
          targetId: newNode.id,
          targetPortId: inPortId,
        };

        // Top/Outgoing Edge: newNode -> oldTarget
        const edge2: EdgeEntity = {
          id: suggestedNewEdge2Id,
          sourceId: newNode.id,
          sourcePortId: outPortId,
          targetId: oldEdge.targetId,
          targetPortId: oldEdge.targetPortId,
        };

        const nextEdges = { ...prev.edges };
        delete nextEdges[oldEdge.id];
        nextEdges[suggestedNewEdge1Id] = edge1;
        nextEdges[suggestedNewEdge2Id] = edge2;

        pushState({
          ...prev,
          nodes: { ...prev.nodes, [newNode.id]: newNode },
          edges: nextEdges,
        });
      } else if (action.type === 'NODE_EXTRACT') {
        const { incomingEdgeId, outgoingEdgeId } = action.payload;
        const inEdge = prev.edges[incomingEdgeId];
        const outEdge = prev.edges[outgoingEdgeId];

        if (!inEdge || !outEdge) return;

        const extractContext: CanConnectContext = {
          ignoredEdgeIds: [incomingEdgeId, outgoingEdgeId],
          actionType: 'NODE_EXTRACT',
        };

        if (
          opts?.canConnect &&
          !opts.canConnect(
            inEdge.sourceId,
            outEdge.targetId,
            inEdge.sourcePortId,
            outEdge.targetPortId,
            extractContext
          )
        ) {
          return;
        }

        const nextEdges = { ...prev.edges };
        // 1. Delete both old edges so diff catches both deletions
        delete nextEdges[incomingEdgeId];
        delete nextEdges[outgoingEdgeId];

        // 2. Create a new bypass edge with a new UUID so diff catches the creation
        const newBypassEdgeId = generateUUID();
        nextEdges[newBypassEdgeId] = {
          id: newBypassEdgeId,
          sourceId: inEdge.sourceId,
          sourcePortId: inEdge.sourcePortId,
          targetId: outEdge.targetId,
          targetPortId: outEdge.targetPortId,
        };

        pushState({
          ...prev,
          edges: nextEdges,
        });
      } else if (action.type === 'EDGE_REWIRE') {
        const { edgeId, newTargetId, newTargetPortId } = action.payload;
        if (!newTargetId || !prev.nodes[newTargetId] || !prev.edges[edgeId]) return;

        const splicedNodeId = newTargetId;
        const oldEdge = prev.edges[edgeId];
        const origSource = oldEdge.sourceId;
        const origTarget = oldEdge.targetId;

        if (splicedNodeId === origSource || splicedNodeId === origTarget) return;

        const oldIn = Object.values(prev.edges).find((e) => e.targetId === splicedNodeId);
        const oldOut = Object.values(prev.edges).find((e) => e.sourceId === splicedNodeId);
        const shouldBridge = oldIn && oldOut && oldIn.sourceId !== oldOut.targetId;

        // Collect all edges that will be removed by this rewire
        const edgesToIgnore: ID[] = [oldEdge.id];
        if (oldIn) edgesToIgnore.push(oldIn.id);
        if (oldOut) edgesToIgnore.push(oldOut.id);
        const rewireContext: CanConnectContext = {
          ignoredEdgeIds: edgesToIgnore,
          actionType: 'EDGE_REWIRE',
        };

        // Guardrails
        if (opts?.canConnect) {
          if (
            shouldBridge &&
            !opts.canConnect(
              oldIn.sourceId,
              oldOut.targetId,
              oldIn.sourcePortId,
              oldOut.targetPortId,
              rewireContext
            )
          ) {
            return;
          }
          if (
            !opts.canConnect(
              origSource,
              splicedNodeId,
              oldEdge.sourcePortId,
              newTargetPortId,
              rewireContext
            )
          ) {
            return;
          }
          if (
            !opts.canConnect(
              splicedNodeId,
              origTarget,
              undefined,
              oldEdge.targetPortId,
              rewireContext
            )
          ) {
            return;
          }
        }

        const nextEdges: Record<ID, EdgeEntity> = { ...prev.edges };

        // 1. Bridge previous connections (delete both old edges, create new bridge edge)
        if (shouldBridge) {
          delete nextEdges[oldIn.id];
          delete nextEdges[oldOut.id];

          const bridgeEdgeId = generateUUID();
          nextEdges[bridgeEdgeId] = {
            id: bridgeEdgeId,
            sourceId: oldIn.sourceId,
            sourcePortId: oldIn.sourcePortId,
            targetId: oldOut.targetId,
            targetPortId: oldOut.targetPortId,
          };
        } else {
          if (oldIn) delete nextEdges[oldIn.id];
          if (oldOut) delete nextEdges[oldOut.id];
        }

        // 2. Resolve ports on the spliced node
        const splicedNode = prev.nodes[splicedNodeId];
        const inPort =
          (newTargetPortId && splicedNode?.ports.find((p) => p.id === newTargetPortId)) ||
          splicedNode?.ports.find((p) => p.label?.toLowerCase().includes('in')) ||
          splicedNode?.ports.find((p) => p.side === 'bottom') ||
          splicedNode?.ports[0];

        const outPort =
          splicedNode?.ports.find((p) => p.id !== inPort?.id && p.label?.toLowerCase().includes('out')) ||
          splicedNode?.ports.find((p) => p.side === 'top') ||
          splicedNode?.ports.find((p) => p.id !== inPort?.id) ||
          inPort;

        const targetPortId = inPort?.id || 'p_in';
        const sourcePortId = outPort?.id || 'p_out';

        // 3. Delete original edge
        delete nextEdges[edgeId];

        // 4. Create incoming edge: origSource -> splicedNode
        const firstEdgeId = generateUUID();
        nextEdges[firstEdgeId] = {
          id: firstEdgeId,
          sourceId: origSource,
          sourcePortId: oldEdge.sourcePortId,
          targetId: splicedNodeId,
          targetPortId: targetPortId,
        };

        // 5. Create outgoing edge: splicedNode -> origTarget
        const secondEdgeId = generateUUID();
        nextEdges[secondEdgeId] = {
          id: secondEdgeId,
          sourceId: splicedNodeId,
          sourcePortId: sourcePortId,
          targetId: origTarget,
          targetPortId: oldEdge.targetPortId,
        };

        pushState({ ...prev, edges: nextEdges });
      } else if (action.type === 'NODE_ADD_CONNECTED') {
        const {
          sourceNode,
          position,
          portId,
          direction,
          suggestedNewNodeId,
          suggestedNewEdgeId,
        } = action.payload;

        const isBT = direction === 'BT';
        const isTB = direction === 'TB';
        const isRL = direction === 'RL';

        const inSide: 'top' | 'bottom' | 'left' | 'right' = isBT
          ? 'bottom'
          : isTB
          ? 'top'
          : isRL
          ? 'right'
          : 'left';
        const outSide: 'top' | 'bottom' | 'left' | 'right' = isBT
          ? 'top'
          : isTB
          ? 'bottom'
          : isRL
          ? 'left'
          : 'right';

        const fallbackInPortId = `p_in_${Date.now()}`;
        const fallbackOutPortId = `p_out_${Date.now() + 1}`;

        const clickedPort = portId
          ? sourceNode.ports.find((p) => p.id === portId)
          : undefined;
        const clickedLabel = clickedPort?.label?.toLowerCase() || '';
        const isIncomingByLabel =
          clickedLabel === 'in' ||
          clickedLabel.startsWith('in_') ||
          clickedLabel.endsWith('_in');
        const isOutgoingByLabel =
          clickedLabel === 'out' ||
          clickedLabel.startsWith('out_') ||
          clickedLabel.endsWith('_out');

        const isIncomingBySide =
          (isBT && position === 'bottom') ||
          (isTB && position === 'top') ||
          (!isBT && !isTB && !isRL && position === 'left') ||
          (isRL && position === 'right');

        const isPrepending = isIncomingByLabel
          ? true
          : isOutgoingByLabel
          ? false
          : isIncomingBySide;

        const sourceId = isPrepending ? suggestedNewNodeId : sourceNode.id;
        const targetId = isPrepending ? sourceNode.id : suggestedNewNodeId;

        if (opts?.canConnect && !opts.canConnect(sourceId, targetId)) {
          return;
        }

        const customProps = opts?.createNodeEntity?.({
          sourceNode,
          position,
          direction,
          suggestedType: sourceNode.type,
        });

        const newNode: NodeEntity = {
          id: customProps?.id || suggestedNewNodeId,
          label: customProps?.label || `Node ${Object.keys(prev.nodes).length + 1}`,
          type: customProps?.type || sourceNode.type,
          ports: customProps?.ports || [
            { id: fallbackInPortId, label: 'in', side: inSide },
            { id: fallbackOutPortId, label: 'out', side: outSide },
          ],
          data: customProps?.data || {},
          parentId: customProps?.parentId ?? sourceNode?.parentId ?? null,
          ...customProps,
        };

        const resolvedInPort =
          newNode.ports.find((p) => p.label.toLowerCase().includes('in')) ||
          newNode.ports.find((p) => p.side === inSide) ||
          newNode.ports[0];

        const resolvedOutPort =
          newNode.ports.find((p) => p.label.toLowerCase().includes('out')) ||
          newNode.ports.find((p) => p.side === outSide) ||
          newNode.ports[newNode.ports.length - 1];

        const inPortId = resolvedInPort ? resolvedInPort.id : fallbackInPortId;
        const outPortId = resolvedOutPort ? resolvedOutPort.id : fallbackOutPortId;

        const currentInPort =
          clickedPort ||
          sourceNode.ports.find((p) => p.label.toLowerCase() === 'in') ||
          sourceNode.ports[0];
        const currentOutPort =
          clickedPort ||
          sourceNode.ports.find((p) => p.label.toLowerCase() === 'out') ||
          sourceNode.ports[sourceNode.ports.length - 1];

        const newEdge: EdgeEntity = isPrepending
          ? {
              id: suggestedNewEdgeId,
              sourceId: newNode.id,
              sourcePortId: outPortId,
              targetId: sourceNode.id,
              targetPortId: currentInPort?.id || 'in',
            }
          : {
              id: suggestedNewEdgeId,
              sourceId: sourceNode.id,
              sourcePortId: currentOutPort?.id || 'out',
              targetId: newNode.id,
              targetPortId: inPortId,
            };

        pushState({
          ...prev,
          nodes: { ...prev.nodes, [newNode.id]: newNode },
          edges: { ...prev.edges, [suggestedNewEdgeId]: newEdge },
        });
      } else if (action.type === 'CONTAINER_TOGGLE_COLLAPSE') {
        const { containerId, collapsed } = action.payload;
        if (prev.containers[containerId]) {
          pushState({
            ...prev,
            containers: {
              ...prev.containers,
              [containerId]: { ...prev.containers[containerId], collapsed },
            },
          });
        }
      } else if (action.type === 'NODE_UPDATE') {
        const { id, updates } = action.payload;
        if (prev.nodes[id]) {
          pushState({
            ...prev,
            nodes: {
              ...prev.nodes,
              [id]: { ...prev.nodes[id], ...updates }
            }
          });
        }
      } else if (action.type === 'EDGE_CREATE') {
        const edge = action.payload.edge;
        const edgeSourceId = edge.sourceId;
        const edgeTargetId = edge.targetId;
        const edgeSourcePortId = edge.sourcePortId;
        const edgeTargetPortId = edge.targetPortId;

        if (
          opts?.canConnect &&
          !opts.canConnect(edgeSourceId, edgeTargetId, edgeSourcePortId, edgeTargetPortId)
        ) {
          return;
        }

        const id = (action.payload as any).id || (edge as any).id || generateUUID();
        pushState({
          ...prev,
          edges: {
            ...prev.edges,
            [id]: { id, ...edge } as EdgeEntity,
          },
        });
      } else if (action.type === 'EDGE_DELETE') {
        const edgeId = action.payload.edgeId || (action.payload as any).id;
        const nextEdges = { ...prev.edges };
        delete nextEdges[edgeId];
        pushState({ ...prev, edges: nextEdges });
      } else {
        // Fallback for custom delete actions passed through applyAction
        const rawAction = action as any;
        if (
          rawAction.type === 'NODE_DELETE' ||
          rawAction.type === 'DELETE_SELECTION' ||
          rawAction.type === 'SELECTION_DELETE'
        ) {
          const payload = rawAction.payload || {};
          const rawIds: string[] = [];
          if (payload.nodeId) rawIds.push(payload.nodeId);
          if (payload.id) rawIds.push(payload.id);
          if (Array.isArray(payload.selectedIds)) rawIds.push(...payload.selectedIds);
          if (Array.isArray(payload.ids)) rawIds.push(...payload.ids);
          deleteSelection(rawIds);
        }
      }
    },
    [currentGraph, pushState, deleteSelection]
  );

  function collectSelectionSubgraph(
    graph: LogicalGraph,
    initialIds: ID[]
  ): {
    nodes: NodeEntity[];
    containers: ContainerEntity[];
    edges: EdgeEntity[];
    nodeIds: Set<ID>;
    containerIds: Set<ID>;
  } {
    const containerIds = new Set<ID>();
    const nodeIds = new Set<ID>();
    const queue: ID[] = [];

    for (const id of initialIds) {
      if (graph.containers[id] && !containerIds.has(id)) {
        containerIds.add(id);
        queue.push(id);
      } else if (graph.nodes[id]) {
        nodeIds.add(id);
      }
    }

    // Recursively include all descendant containers and nodes inside selected containers
    while (queue.length > 0) {
      const parentId = queue.shift()!;

      for (const container of Object.values(graph.containers)) {
        if (container.parentId === parentId && !containerIds.has(container.id)) {
          containerIds.add(container.id);
          queue.push(container.id);
        }
      }

      for (const node of Object.values(graph.nodes)) {
        if (node.parentId === parentId) {
          nodeIds.add(node.id);
        }
      }
    }

    const containers = Array.from(containerIds).map(
      (id) => JSON.parse(JSON.stringify(graph.containers[id])) as ContainerEntity
    );
    const nodes = Array.from(nodeIds).map(
      (id) => JSON.parse(JSON.stringify(graph.nodes[id])) as NodeEntity
    );

    // Include edges only when both endpoints are in the copied node set
    const edges = Object.values(graph.edges)
      .filter((edge) => nodeIds.has(edge.sourceId) && nodeIds.has(edge.targetId))
      .map((edge) => JSON.parse(JSON.stringify(edge)) as EdgeEntity);

    return { nodes, containers, edges, nodeIds, containerIds };
  }

const copyEntity = useCallback(
    (idOrIds: ID | ID[]) => {
      const ids = Array.isArray(idOrIds) ? idOrIds : [idOrIds];
      const { nodes, containers, edges } = collectSelectionSubgraph(currentGraph, ids);
      if (nodes.length === 0 && containers.length === 0) return;

      setClipboard({
        nodes,
        containers,
        edges,
        isCut: false,
      });
    },
    [currentGraph]
  );

  const cutEntity = useCallback(
    (idOrIds: ID | ID[]) => {
      const ids = Array.isArray(idOrIds) ? idOrIds : [idOrIds];
      const { nodes, containers, edges, nodeIds, containerIds } =
        collectSelectionSubgraph(currentGraph, ids);
      if (nodes.length === 0 && containers.length === 0) return;

      const allEntityIds = [...nodeIds, ...containerIds];
      if (optionsRef.current?.canDelete) {
        const allowed = optionsRef.current.canDelete(allEntityIds);
        if (allowed === false) return;
        if (Array.isArray(allowed) && allowed.length === 0) return;
      }

      setClipboard({
        nodes,
        containers,
        edges,
        isCut: true,
      });

      const nextNodes = { ...currentGraph.nodes };
      const nextContainers = { ...currentGraph.containers };
      const nextEdges = { ...currentGraph.edges };

      for (const id of nodeIds) delete nextNodes[id];
      for (const id of containerIds) delete nextContainers[id];
      for (const edge of edges) delete nextEdges[edge.id];

      pushState({
        ...currentGraph,
        nodes: nextNodes,
        containers: nextContainers,
        edges: nextEdges,
      });
    },
    [currentGraph, pushState]
  );

  const pasteEntity = useCallback((): ID[] => {
    if (
      !clipboard ||
      (clipboard.nodes.length === 0 && clipboard.containers.length === 0)
    ) {
      return [];
    }

    const containerIdMap = new Map<ID, ID>();
    const nodeIdMap = new Map<ID, ID>();
    const portIdMap = new Map<string, ID>();

    for (const c of clipboard.containers) {
      containerIdMap.set(c.id, generateUUID());
    }
    for (const n of clipboard.nodes) {
      nodeIdMap.set(n.id, generateUUID());
    }

    const resolveParentId = (oldParentId?: ID | null): ID | null | undefined => {
      if (!oldParentId) return oldParentId;
      if (containerIdMap.has(oldParentId)) {
        return containerIdMap.get(oldParentId)!;
      }
      return currentGraph.containers[oldParentId] ? oldParentId : null;
    };

    const nextContainers = { ...currentGraph.containers };
    const nextNodes = { ...currentGraph.nodes };
    const nextEdges = { ...currentGraph.edges };
    const pastedIds: ID[] = [];

    for (const baseContainer of clipboard.containers) {
      const newId = containerIdMap.get(baseContainer.id)!;
      const isTopLevelCopy =
        !baseContainer.parentId || !containerIdMap.has(baseContainer.parentId);

      nextContainers[newId] = {
        ...JSON.parse(JSON.stringify(baseContainer)),
        id: newId,
        parentId: resolveParentId(baseContainer.parentId),
        label:
          baseContainer.label && isTopLevelCopy
            ? `${baseContainer.label} (Copy)`
            : baseContainer.label || '',
      };
      pastedIds.push(newId);
    }

    for (const baseNode of clipboard.nodes) {
      const newId = nodeIdMap.get(baseNode.id)!;
      const isTopLevelCopy =
        !baseNode.parentId || !containerIdMap.has(baseNode.parentId);

      const newPorts = (baseNode.ports || []).map((port) => {
        const newPortId = generateUUID();
        portIdMap.set(`${baseNode.id}::${port.id}`, newPortId);
        return {
          ...JSON.parse(JSON.stringify(port)),
          id: newPortId,
        };
      });

      nextNodes[newId] = {
        ...JSON.parse(JSON.stringify(baseNode)),
        id: newId,
        parentId: resolveParentId(baseNode.parentId),
        label:
          baseNode.label && isTopLevelCopy
            ? `${baseNode.label} (Copy)`
            : baseNode.label || '',
        ports: newPorts,
      };
      pastedIds.push(newId);
    }

    for (const baseEdge of clipboard.edges) {
      const newSourceId = nodeIdMap.get(baseEdge.sourceId);
      const newTargetId = nodeIdMap.get(baseEdge.targetId);
      const newSourcePortId = portIdMap.get(
        `${baseEdge.sourceId}::${baseEdge.sourcePortId}`
      );
      const newTargetPortId = portIdMap.get(
        `${baseEdge.targetId}::${baseEdge.targetPortId}`
      );

      if (!newSourceId || !newTargetId || !newSourcePortId || !newTargetPortId) {
        continue;
      }

      const newEdgeId = generateUUID();
      nextEdges[newEdgeId] = {
        ...JSON.parse(JSON.stringify(baseEdge)),
        id: newEdgeId,
        sourceId: newSourceId,
        sourcePortId: newSourcePortId,
        targetId: newTargetId,
        targetPortId: newTargetPortId,
      };
    }

    pushState({
      ...currentGraph,
      containers: nextContainers,
      nodes: nextNodes,
      edges: nextEdges,
    });

    return pastedIds;
  }, [clipboard, currentGraph, pushState]);

  return {
    graph: currentGraph,
    setGraphDirect,
    applyAction,
    undo,
    redo,
    copyEntity,
    cutEntity,
    pasteEntity,
    deleteSelection,
    canUndo: state.index > 0,
    canRedo: state.index < state.history.length - 1,
  };
}
