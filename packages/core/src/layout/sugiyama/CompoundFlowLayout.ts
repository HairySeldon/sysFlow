// packages/core/src/layout/sugiyama/CompoundFlowLayout.ts

import { ID, LogicalGraph } from '../../models';
import { LayoutOptions, LayoutResult, NodeLayoutResult } from '../LayoutEngine';
import { LocalBox } from '../CompoundArranger';
import { CycleDecoupler } from './CycleDecoupler';
import { LayerAssignment } from './LayerAssignment';
import { CoordinateAssigner } from './CoordinateAssigner';

const PRIMARY_GAP = 70;
const SECONDARY_GAP = 28;
const COMPONENT_GAP = 48;
const CANVAS_MARGIN = 60;

const CONTAINER_PADDING_X = 22;
const CONTAINER_PADDING_Y = 18;
const HEADER_HEIGHT = 38;
const COLLAPSED_WIDTH = 210;
const COLLAPSED_HEIGHT = 36;
const EMPTY_WIDTH = 260;
const EMPTY_HEIGHT = 160;
const DEFAULT_NODE_WIDTH = 180;
const DEFAULT_NODE_HEIGHT = 54;

interface ComponentResult {
  width: number;
  height: number;
  boxes: LocalBox[];
}

export class CompoundFlowLayout {
  public static execute(
    graph: LogicalGraph,
    measurements: Map<ID, { width: number; height: number }>,
    options: LayoutOptions = {}
  ): LayoutResult {
    const nodesLayout: Record<ID, NodeLayoutResult> = {};
    const containersLayout: Record<ID, NodeLayoutResult> = {};

    const direction = options.direction ?? 'TB';
    const isVertical = direction === 'TB' || direction === 'BT';

    const directChildrenMap = getDirectChildrenMap(graph);

    // 1. Identify visible flow leaves:
    //    - nodes not inside a collapsed container
    //    - collapsed containers not inside another collapsed container
    //    - empty expanded containers not inside a collapsed container
    const flowLeafIds: ID[] = [];
    const flowLeafSet = new Set<ID>();

    for (const id of Object.keys(graph.nodes)) {
      if (!isInsideCollapsed(id, graph)) {
        flowLeafIds.push(id);
        flowLeafSet.add(id);
      }
    }

    for (const [cId, cont] of Object.entries(graph.containers)) {
      if (isInsideCollapsed(cId, graph)) continue;
      const children = directChildrenMap.get(cId) || [];
      if (cont.collapsed || children.length === 0) {
        flowLeafIds.push(cId);
        flowLeafSet.add(cId);
      }
    }

    if (flowLeafIds.length === 0) {
      return { nodes: nodesLayout, containers: containersLayout };
    }

    const getLeafDim = (id: ID): { width: number; height: number } => {
      const cont = graph.containers[id];
      if (cont) {
        if (cont.collapsed) {
          return { width: COLLAPSED_WIDTH, height: COLLAPSED_HEIGHT };
        }
        return {
          width: measurements.get(id)?.width || EMPTY_WIDTH,
          height: measurements.get(id)?.height || EMPTY_HEIGHT
        };
      }
      return {
        width: measurements.get(id)?.width || DEFAULT_NODE_WIDTH,
        height: measurements.get(id)?.height || DEFAULT_NODE_HEIGHT
      };
    };

    // 2. Resolve edges onto flow leaves
    const resolvedEdges: Array<{ sourceId: ID; targetId: ID }> = [];
    const seenEdgeKeys = new Set<string>();

    for (const edge of Object.values(graph.edges)) {
      const src = resolveToFlowLeaf(edge.sourceId, flowLeafSet, directChildrenMap, graph);
      const tgt = resolveToFlowLeaf(edge.targetId, flowLeafSet, directChildrenMap, graph);
      if (src && tgt && src !== tgt) {
        const key = `${src}->${tgt}`;
        if (!seenEdgeKeys.has(key)) {
          seenEdgeKeys.add(key);
          resolvedEdges.push({ sourceId: src, targetId: tgt });
        }
      }
    }

    // 3. Split into weakly connected components
    const components = splitConnectedComponents(flowLeafIds, resolvedEdges);

    // 4. Layout each component independently and pack side-by-side
    let offsetX = CANVAS_MARGIN;
    let offsetY = CANVAS_MARGIN;

    for (const compIds of components) {
      const compSet = new Set(compIds);
      const compEdges = resolvedEdges.filter(
        (e) => compSet.has(e.sourceId) && compSet.has(e.targetId)
      );

      const compResult = layoutComponent(compIds, compEdges, graph, getLeafDim, options);

      for (const box of compResult.boxes) {
        const worldBox: NodeLayoutResult = {
          id: box.id,
          x: offsetX + box.localX,
          y: offsetY + box.localY,
          width: box.width,
          height: box.height
        };

        if (graph.containers[box.id]) {
          containersLayout[box.id] = worldBox;
        } else {
          nodesLayout[box.id] = worldBox;
        }
      }

      if (isVertical) {
        offsetX += compResult.width + COMPONENT_GAP;
      } else {
        offsetY += compResult.height + COMPONENT_GAP;
      }
    }

    // 5. Wrap expanded non-empty containers bottom-up around their placed children
    const depths = getContainerDepths(graph);
    const sortedContainers = Object.keys(graph.containers).sort(
      (a, b) => (depths.get(b) || 0) - (depths.get(a) || 0)
    );

    for (const cId of sortedContainers) {
      const cont = graph.containers[cId];
      if (!cont || cont.collapsed || isInsideCollapsed(cId, graph)) continue;

      const childIds = directChildrenMap.get(cId) || [];
      if (childIds.length === 0) continue; // empty container already placed as leaf

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const childId of childIds) {
        const box = nodesLayout[childId] || containersLayout[childId];
        if (!box) continue;
        minX = Math.min(minX, box.x);
        minY = Math.min(minY, box.y);
        maxX = Math.max(maxX, box.x + box.width);
        maxY = Math.max(maxY, box.y + box.height);
      }

      if (!Number.isFinite(minX)) continue;

      containersLayout[cId] = {
        id: cId,
        x: minX - CONTAINER_PADDING_X,
        y: minY - HEADER_HEIGHT - CONTAINER_PADDING_Y,
        width: Math.max(maxX - minX + CONTAINER_PADDING_X * 2, COLLAPSED_WIDTH),
        height: maxY - minY + HEADER_HEIGHT + CONTAINER_PADDING_Y * 2
      };
    }

    CoordinateAssigner.assignDynamicPortSides(graph, nodesLayout, containersLayout);
    return { nodes: nodesLayout, containers: containersLayout };
  }
}

function layoutComponent(
  componentLeafIds: ID[],
  componentEdges: Array<{ sourceId: ID; targetId: ID }>,
  graph: LogicalGraph,
  getLeafDim: (id: ID) => { width: number; height: number },
  options: LayoutOptions
): ComponentResult {
  const direction = options.direction ?? 'TB';
  const isVertical = direction === 'TB' || direction === 'BT';
  const isReverse = direction === 'BT' || direction === 'RL';

  // 1. Cycle decoupling & global layer assignment on leaves
  const { adjList } = CycleDecoupler.decoupleSubgraph(componentLeafIds, componentEdges);
  const layers = LayerAssignment.assignLayers(
    componentLeafIds,
    adjList,
    isReverse ? 'alap' : 'asap'
  );

  const rankMap = new Map<ID, number>();
  for (const [rank, ids] of layers.entries()) {
    for (const id of ids) rankMap.set(id, rank);
  }

  // 2. Virtual dummy nodes for long edges (span > 1)
  const dummyIds = new Set<ID>();
  const dummyParents = new Map<ID, ID | null>();
  const layeredAdj = new Map<ID, Set<ID>>();
  const layeredInAdj = new Map<ID, Set<ID>>();

  const ensureNode = (id: ID) => {
    if (!layeredAdj.has(id)) layeredAdj.set(id, new Set());
    if (!layeredInAdj.has(id)) layeredInAdj.set(id, new Set());
  };
  for (const id of componentLeafIds) ensureNode(id);

  let dummySeq = 0;
  for (const [u, targets] of adjList.entries()) {
    const rU = rankMap.get(u)!;
    for (const v of targets) {
      const rV = rankMap.get(v)!;
      if (rV - rU <= 1) {
        layeredAdj.get(u)!.add(v);
        layeredInAdj.get(v)!.add(u);
      } else {
        const commonAncestors = getCommonContainerChain(u, v, graph, dummyParents);
        const dummyParent =
          commonAncestors.length > 0 ? commonAncestors[commonAncestors.length - 1] : null;

        let prev = u;
        const edgeSeq = dummySeq++;
        for (let r = rU + 1; r < rV; r++) {
          const dummyId: ID = `__dummy_${edgeSeq}_${r}`;
          dummyIds.add(dummyId);
          dummyParents.set(dummyId, dummyParent);
          ensureNode(dummyId);

          if (!layers.has(r)) layers.set(r, []);
          layers.get(r)!.push(dummyId);
          rankMap.set(dummyId, r);

          layeredAdj.get(prev)!.add(dummyId);
          layeredInAdj.get(dummyId)!.add(prev);
          prev = dummyId;
        }
        layeredAdj.get(prev)!.add(v);
        layeredInAdj.get(v)!.add(prev);
      }
    }
  }

  // 3. Container-contiguous layer ordering (barycenter sweeps)
  const sortedRankKeys = Array.from(layers.keys()).sort((a, b) => a - b);
  const orderedLayersMap = new Map<number, ID[]>();

  for (const rank of sortedRankKeys) {
    const ids = layers.get(rank) || [];
    const initScore = new Map<ID, number>();
    ids.forEach((id, idx) => initScore.set(id, idx));
    orderedLayersMap.set(
      rank,
      orderLayerByContainerTree(ids, initScore, graph, dummyParents)
    );
  }

  for (let pass = 0; pass < 4; pass++) {
    // Downward sweep
    for (let li = 1; li < sortedRankKeys.length; li++) {
      const prevRank = sortedRankKeys[li - 1];
      const currRank = sortedRankKeys[li];
      const prevPos = new Map<ID, number>();
      orderedLayersMap.get(prevRank)!.forEach((id, idx) => prevPos.set(id, idx));

      const currIds = orderedLayersMap.get(currRank)!;
      const barycenter = new Map<ID, number>();
      currIds.forEach((id, idx) => {
        const neighbors = Array.from(layeredInAdj.get(id) || []).filter((u) => prevPos.has(u));
        if (neighbors.length === 0) {
          barycenter.set(id, idx);
        } else {
          const avg =
            neighbors.reduce((sum, u) => sum + prevPos.get(u)!, 0) / neighbors.length;
          barycenter.set(id, avg);
        }
      });

      orderedLayersMap.set(
        currRank,
        orderLayerByContainerTree(currIds, barycenter, graph, dummyParents)
      );
    }

    // Upward sweep
    for (let li = sortedRankKeys.length - 2; li >= 0; li--) {
      const nextRank = sortedRankKeys[li + 1];
      const currRank = sortedRankKeys[li];
      const nextPos = new Map<ID, number>();
      orderedLayersMap.get(nextRank)!.forEach((id, idx) => nextPos.set(id, idx));

      const currIds = orderedLayersMap.get(currRank)!;
      const barycenter = new Map<ID, number>();
      currIds.forEach((id, idx) => {
        const neighbors = Array.from(layeredAdj.get(id) || []).filter((v) => nextPos.has(v));
        if (neighbors.length === 0) {
          barycenter.set(id, idx);
        } else {
          const avg =
            neighbors.reduce((sum, v) => sum + nextPos.get(v)!, 0) / neighbors.length;
          barycenter.set(id, avg);
        }
      });

      orderedLayersMap.set(
        currRank,
        orderLayerByContainerTree(currIds, barycenter, graph, dummyParents)
      );
    }
  }

  const orderedLayerArrays = sortedRankKeys.map((r) => orderedLayersMap.get(r)!);

  // 4. Secondary-axis coordinates via Brandes-Kopf with container boundary padding
  const dummyBreadth = Math.max(0, (options.channelSpacing ?? SECONDARY_GAP) - SECONDARY_GAP);
  const getBreadth = (id: ID): number => {
    if (dummyIds.has(id)) return dummyBreadth;
    const dim = getLeafDim(id);
    return isVertical ? dim.width : dim.height;
  };

  const boundaryPadPerEdge = isVertical
    ? CONTAINER_PADDING_X
    : HEADER_HEIGHT + CONTAINER_PADDING_Y;

  const getGap = (leftId: ID, rightId: ID): number => {
    const c1 = getContainerChain(leftId, graph, dummyParents);
    const c2 = getContainerChain(rightId, graph, dummyParents);
    let common = 0;
    while (common < c1.length && common < c2.length && c1[common] === c2[common]) {
      common++;
    }
    const boundariesCrossed = c1.length - common + (c2.length - common);
    return SECONDARY_GAP + boundariesCrossed * boundaryPadPerEdge;
  };

  const secondaryPos = CoordinateAssigner.assignBrandesKopf({
    layers: orderedLayerArrays,
    adjList: layeredAdj,
    inAdjList: layeredInAdj,
    dummyIds,
    getBreadth,
    secondaryGap: SECONDARY_GAP,
    getGap
  });

  // 5. Filter to placement ranks containing real nodes
  const rawPlacementRanks = isReverse ? [...sortedRankKeys].reverse() : sortedRankKeys;
  const placementRanks = rawPlacementRanks.filter((r) =>
    (orderedLayersMap.get(r) || []).some((id) => !dummyIds.has(id))
  );

  // Compute container spans across placement ranks
  const containerSpan = new Map<ID, { minPIdx: number; maxPIdx: number }>();
  const containerLeaves = new Map<ID, ID[]>();

  for (let pIdx = 0; pIdx < placementRanks.length; pIdx++) {
    const rank = placementRanks[pIdx];
    for (const id of orderedLayersMap.get(rank) || []) {
      if (dummyIds.has(id)) continue;
      for (const cId of getContainerChain(id, graph, dummyParents)) {
        const span = containerSpan.get(cId);
        if (!span) {
          containerSpan.set(cId, { minPIdx: pIdx, maxPIdx: pIdx });
        } else {
          span.minPIdx = Math.min(span.minPIdx, pIdx);
          span.maxPIdx = Math.max(span.maxPIdx, pIdx);
        }
        if (!containerLeaves.has(cId)) containerLeaves.set(cId, []);
        containerLeaves.get(cId)!.push(id);
      }
    }
  }

  // 6. Container-span clearance pass (prevents box overlaps across multi-rank containers)
  const orderedRealLayers = placementRanks.map((r) =>
    (orderedLayersMap.get(r) || []).filter((id) => !dummyIds.has(id))
  );
  const depths = getContainerDepths(graph);
  const spannedContainersDeepestFirst = Array.from(containerSpan.keys()).sort(
    (a, b) => (depths.get(b) || 0) - (depths.get(a) || 0)
  );

  const secPadBefore = isVertical ? CONTAINER_PADDING_X : HEADER_HEIGHT + CONTAINER_PADDING_Y;
  const secPadAfter = isVertical ? CONTAINER_PADDING_X : CONTAINER_PADDING_Y;

  for (let iter = 0; iter < 2; iter++) {
    for (const cId of spannedContainersDeepestFirst) {
      const span = containerSpan.get(cId)!;
      const leaves = containerLeaves.get(cId)!;
      const leafSet = new Set(leaves);

      const getContainerBounds = () => {
        let minS = Infinity;
        let maxS = -Infinity;
        for (const id of leaves) {
          const s = secondaryPos.get(id) ?? 0;
          minS = Math.min(minS, s);
          maxS = Math.max(maxS, s + getBreadth(id));
        }
        return { left: minS - secPadBefore, right: maxS + secPadAfter };
      };

      // First push container right if any preceding node in any spanned layer intrudes
      let pushC = 0;
      let bounds = getContainerBounds();

      for (let pIdx = span.minPIdx; pIdx <= span.maxPIdx; pIdx++) {
        const layer = orderedRealLayers[pIdx];
        const firstIdx = layer.findIndex((id) => leafSet.has(id));
        if (firstIdx <= 0) continue;

        for (let i = 0; i < firstIdx; i++) {
          const u = layer[i];
          const uRight = (secondaryPos.get(u) ?? 0) + getBreadth(u);
          pushC = Math.max(pushC, uRight + SECONDARY_GAP - bounds.left);
        }
      }

      if (pushC > 0) {
        for (const id of leaves) {
          secondaryPos.set(id, (secondaryPos.get(id) ?? 0) + pushC);
        }
        bounds = getContainerBounds();
      }

      // Then push any succeeding nodes right if container right edge intrudes
      for (let pIdx = span.minPIdx; pIdx <= span.maxPIdx; pIdx++) {
        const layer = orderedRealLayers[pIdx];
        let lastIdx = -1;
        for (let i = layer.length - 1; i >= 0; i--) {
          if (leafSet.has(layer[i])) {
            lastIdx = i;
            break;
          }
        }
        if (lastIdx === -1 || lastIdx === layer.length - 1) continue;

        let minAllowed = bounds.right + SECONDARY_GAP;
        for (let i = lastIdx + 1; i < layer.length; i++) {
          const v = layer[i];
          const curPos = secondaryPos.get(v) ?? 0;
          if (curPos < minAllowed) {
            secondaryPos.set(v, minAllowed);
            minAllowed += getBreadth(v) + SECONDARY_GAP;
          } else {
            minAllowed = curPos + getBreadth(v) + SECONDARY_GAP;
          }
        }
      }
    }
  }

  // Normalize secondary axis to start at 0 across real nodes
  let minSecondary = Infinity;
  for (const id of componentLeafIds) {
    const pos = secondaryPos.get(id);
    if (pos !== undefined) minSecondary = Math.min(minSecondary, pos);
  }
  const secShift = Number.isFinite(minSecondary) && minSecondary !== 0 ? -minSecondary : 0;

  // 7. Primary-axis layout with header/padding reservation
  const boxes: LocalBox[] = [];
  let curPrimary = 0;

  for (let pIdx = 0; pIdx < placementRanks.length; pIdx++) {
    const entities = orderedRealLayers[pIdx];

    let maxStartNesting = 0;
    let maxEndNesting = 0;
    for (const id of entities) {
      const chain = getContainerChain(id, graph, dummyParents);
      let startsHere = 0;
      let endsHere = 0;
      for (const cId of chain) {
        const span = containerSpan.get(cId);
        if (span?.minPIdx === pIdx) startsHere++;
        if (span?.maxPIdx === pIdx) endsHere++;
      }
      maxStartNesting = Math.max(maxStartNesting, startsHere);
      maxEndNesting = Math.max(maxEndNesting, endsHere);
    }

    const startPad = isVertical
      ? maxStartNesting * (HEADER_HEIGHT + CONTAINER_PADDING_Y)
      : maxStartNesting * CONTAINER_PADDING_X;
    const endPad = isVertical
      ? maxEndNesting * CONTAINER_PADDING_Y
      : maxEndNesting * CONTAINER_PADDING_X;

    curPrimary += startPad;

    let maxPrimaryBreadth = 0;
    for (const id of entities) {
      const dim = getLeafDim(id);
      const pb = isVertical ? dim.height : dim.width;
      const sPos = (secondaryPos.get(id) ?? 0) + secShift;

      boxes.push({
        id,
        localX: isVertical ? sPos : curPrimary,
        localY: isVertical ? curPrimary : sPos,
        width: dim.width,
        height: dim.height
      });

      maxPrimaryBreadth = Math.max(maxPrimaryBreadth, pb);
    }

    curPrimary += maxPrimaryBreadth + endPad + PRIMARY_GAP;
  }

  const overallW = Math.max(...boxes.map((b) => b.localX + b.width), 0);
  const overallH = Math.max(...boxes.map((b) => b.localY + b.height), 0);

  return { width: overallW, height: overallH, boxes };
}

function orderLayerByContainerTree(
  layerIds: ID[],
  barycenter: Map<ID, number>,
  graph: LogicalGraph,
  dummyParents: Map<ID, ID | null>
): ID[] {
  interface GroupNode {
    key: ID;
    leafId?: ID;
    score: number;
  }

  const childrenByParent = new Map<ID | null, GroupNode[]>();
  const seenContainers = new Set<ID>();

  const ensureContainerNode = (cId: ID) => {
    if (seenContainers.has(cId)) return;
    seenContainers.add(cId);
    const p = graph.containers[cId]?.parentId ?? null;
    if (!childrenByParent.has(p)) childrenByParent.set(p, []);
    childrenByParent.get(p)!.push({ key: cId, score: 0 });
  };

  for (const id of layerIds) {
    const chain = getContainerChain(id, graph, dummyParents);
    for (const cId of chain) ensureContainerNode(cId);

    const parentId = chain.length > 0 ? chain[chain.length - 1] : null;
    if (!childrenByParent.has(parentId)) childrenByParent.set(parentId, []);
    childrenByParent.get(parentId)!.push({
      key: id,
      leafId: id,
      score: barycenter.get(id) ?? 0
    });
  }

  const sortAndFlatten = (parentId: ID | null): { ids: ID[]; avgScore: number } => {
    const items = childrenByParent.get(parentId) || [];
    const evaluated = items.map((item) => {
      if (item.leafId) {
        return { ids: [item.leafId], avgScore: item.score };
      }
      return sortAndFlatten(item.key);
    });

    evaluated.sort((a, b) => a.avgScore - b.avgScore);
    const flat = evaluated.flatMap((e) => e.ids);
    const avgScore =
      evaluated.length > 0
        ? evaluated.reduce((s, e) => s + e.avgScore, 0) / evaluated.length
        : 0;
    return { ids: flat, avgScore };
  };

  return sortAndFlatten(null).ids;
}

function splitConnectedComponents(
  nodeIds: ID[],
  edges: Array<{ sourceId: ID; targetId: ID }>
): ID[][] {
  const nodeSet = new Set(nodeIds);
  const undirected = new Map<ID, ID[]>();
  for (const id of nodeIds) undirected.set(id, []);

  for (const e of edges) {
    if (!nodeSet.has(e.sourceId) || !nodeSet.has(e.targetId)) continue;
    undirected.get(e.sourceId)!.push(e.targetId);
    undirected.get(e.targetId)!.push(e.sourceId);
  }

  const visited = new Set<ID>();
  const components: ID[][] = [];

  for (const startId of nodeIds) {
    if (visited.has(startId)) continue;
    const comp: ID[] = [];
    const queue: ID[] = [startId];
    visited.add(startId);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      comp.push(curr);
      for (const next of undirected.get(curr) || []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }

    components.push(comp);
  }

  return components;
}

function resolveToFlowLeaf(
  entityId: ID,
  flowLeafSet: Set<ID>,
  directChildrenMap: Map<ID | null, ID[]>,
  graph: LogicalGraph
): ID | null {
  // Walk up first (handles nodes inside collapsed containers)
  let up: ID | null = entityId;
  while (up) {
    if (flowLeafSet.has(up)) return up;
    up = graph.nodes[up]?.parentId ?? graph.containers[up]?.parentId ?? null;
  }

  // If entityId is an expanded non-empty container, pick its first descendant leaf
  if (graph.containers[entityId]) {
    const queue: ID[] = [...(directChildrenMap.get(entityId) || [])];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (flowLeafSet.has(curr)) return curr;
      const children = directChildrenMap.get(curr);
      if (children) queue.push(...children);
    }
  }

  return null;
}

function isInsideCollapsed(id: ID, graph: LogicalGraph): boolean {
  let curr = graph.nodes[id]?.parentId ?? graph.containers[id]?.parentId ?? null;
  while (curr) {
    if (graph.containers[curr]?.collapsed) return true;
    curr = graph.containers[curr]?.parentId ?? null;
  }
  return false;
}

function getDirectChildrenMap(graph: LogicalGraph): Map<ID | null, ID[]> {
  const map = new Map<ID | null, ID[]>();
  const add = (parentId: ID | null, id: ID) => {
    if (!map.has(parentId)) map.set(parentId, []);
    map.get(parentId)!.push(id);
  };
  for (const [id, n] of Object.entries(graph.nodes)) add(n.parentId ?? null, id);
  for (const [id, c] of Object.entries(graph.containers)) add(c.parentId ?? null, id);
  return map;
}

function getContainerDepths(graph: LogicalGraph): Map<ID, number> {
  const depths = new Map<ID, number>();
  const getDepth = (id: ID): number => {
    if (depths.has(id)) return depths.get(id)!;
    const parentId = graph.containers[id]?.parentId;
    if (!parentId || !graph.containers[parentId]) {
      depths.set(id, 0);
      return 0;
    }
    const d = 1 + getDepth(parentId);
    depths.set(id, d);
    return d;
  };
  for (const cId of Object.keys(graph.containers)) {
    getDepth(cId);
  }
  return depths;
}

function getContainerChain(
  id: ID,
  graph: LogicalGraph,
  dummyParents: Map<ID, ID | null>
): ID[] {
  const chain: ID[] = [];
  let curr: ID | null = dummyParents.has(id)
    ? dummyParents.get(id)!
    : graph.nodes[id]?.parentId ?? graph.containers[id]?.parentId ?? null;

  while (curr) {
    chain.push(curr);
    curr = graph.containers[curr]?.parentId ?? null;
  }
  return chain.reverse(); // outermost -> innermost
}

function getCommonContainerChain(
  u: ID,
  v: ID,
  graph: LogicalGraph,
  dummyParents: Map<ID, ID | null>
): ID[] {
  const c1 = getContainerChain(u, graph, dummyParents);
  const c2 = getContainerChain(v, graph, dummyParents);
  const common: ID[] = [];
  for (let i = 0; i < Math.min(c1.length, c2.length); i++) {
    if (c1[i] === c2[i]) common.push(c1[i]);
    else break;
  }
  return common;
}
