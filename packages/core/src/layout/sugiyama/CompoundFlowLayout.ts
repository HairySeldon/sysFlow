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
  nodeBoxes: LocalBox[];
  containerBoxes: LocalBox[];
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

    // 1. Identify visible flow leaves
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

    // 3. Split into connected components (keeping same-container items together)
    const components = splitConnectedComponents(flowLeafIds, resolvedEdges, graph);

    // 4. Layout each component (including wrapping its containers) and pack side-by-side
    let offsetX = CANVAS_MARGIN;
    let offsetY = CANVAS_MARGIN;

    for (const compIds of components) {
      const compSet = new Set(compIds);
      const compEdges = resolvedEdges.filter(
        (e) => compSet.has(e.sourceId) && compSet.has(e.targetId)
      );

      const compResult = layoutComponent(
        compIds,
        compEdges,
        graph,
        directChildrenMap,
        getLeafDim,
        options
      );

      for (const box of compResult.nodeBoxes) {
        nodesLayout[box.id] = {
          id: box.id,
          x: offsetX + box.localX,
          y: offsetY + box.localY,
          width: box.width,
          height: box.height
        };
      }

      for (const box of compResult.containerBoxes) {
        containersLayout[box.id] = {
          id: box.id,
          x: offsetX + box.localX,
          y: offsetY + box.localY,
          width: box.width,
          height: box.height
        };
      }

      if (isVertical) {
        offsetX += compResult.width + COMPONENT_GAP;
      } else {
        offsetY += compResult.height + COMPONENT_GAP;
      }
    }

    CoordinateAssigner.assignDynamicPortSides(graph, nodesLayout, containersLayout);
    return { nodes: nodesLayout, containers: containersLayout };
  }
}

function layoutComponent(
  componentLeafIds: ID[],
  componentEdges: Array<{ sourceId: ID; targetId: ID }>,
  graph: LogicalGraph,
  directChildrenMap: Map<ID | null, ID[]>,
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

  // Anchor isolated nodes inside containers to their container's entry rank
  // so they don't float to global Rank 0 alongside unrelated root nodes.
  const hasEdge = new Set<ID>();
  for (const e of componentEdges) {
    hasEdge.add(e.sourceId);
    hasEdge.add(e.targetId);
  }

  const emptyDummy = new Map<ID, ID | null>();
  const containerConnectedRankBounds = new Map<ID, { minR: number; maxR: number }>();
  for (const id of componentLeafIds) {
    if (!hasEdge.has(id)) continue;
    const r = rankMap.get(id)!;
    for (const cId of getContainerChain(id, graph, emptyDummy)) {
      const b = containerConnectedRankBounds.get(cId);
      if (!b) {
        containerConnectedRankBounds.set(cId, { minR: r, maxR: r });
      } else {
        b.minR = Math.min(b.minR, r);
        b.maxR = Math.max(b.maxR, r);
      }
    }
  }

  for (const id of componentLeafIds) {
    if (hasEdge.has(id)) continue;
    const chain = getContainerChain(id, graph, emptyDummy);
    if (chain.length === 0) continue;

    let targetRank: number | null = null;
    for (let i = chain.length - 1; i >= 0; i--) {
      const b = containerConnectedRankBounds.get(chain[i]);
      if (b) {
        targetRank = isReverse ? b.maxR : b.minR;
        break;
      }
    }

    const currRank = rankMap.get(id)!;
    if (targetRank !== null && targetRank !== currRank) {
      const currArr = layers.get(currRank);
      if (currArr) {
        const idx = currArr.indexOf(id);
        if (idx !== -1) currArr.splice(idx, 1);
        if (currArr.length === 0) layers.delete(currRank);
      }
      if (!layers.has(targetRank)) layers.set(targetRank, []);
      layers.get(targetRank)!.push(id);
      rankMap.set(id, targetRank);
    }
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
    for (let li = 1; li < sortedRankKeys.length; li++) {
      const prevRank = sortedRankKeys[li - 1];
      const currRank = sortedRankKeys[li];
      const prevPos = new Map<ID, number>();
      orderedLayersMap.get(prevRank)!.forEach((id, idx) => prevPos.set(id, idx));

      const nextPos = new Map<ID, number>();
      if (li + 1 < sortedRankKeys.length) {
        orderedLayersMap.get(sortedRankKeys[li + 1])!.forEach((id, idx) => nextPos.set(id, idx));
      }

      const currIds = orderedLayersMap.get(currRank)!;
      const barycenter = new Map<ID, number>();
      currIds.forEach((id, idx) => {
        const upNeighbors = Array.from(layeredInAdj.get(id) || []).filter((u) => prevPos.has(u));
        const downNeighbors = Array.from(layeredAdj.get(id) || []).filter((v) => nextPos.has(v));

        if (upNeighbors.length > 0 && downNeighbors.length > 0) {
          const upAvg = upNeighbors.reduce((s, u) => s + prevPos.get(u)!, 0) / upNeighbors.length;
          const downAvg =
            downNeighbors.reduce((s, v) => s + nextPos.get(v)!, 0) / downNeighbors.length;
          barycenter.set(id, upAvg * 0.8 + downAvg * 0.2);
        } else if (upNeighbors.length > 0) {
          barycenter.set(
            id,
            upNeighbors.reduce((s, u) => s + prevPos.get(u)!, 0) / upNeighbors.length
          );
        } else if (downNeighbors.length > 0) {
          barycenter.set(
            id,
            downNeighbors.reduce((s, v) => s + nextPos.get(v)!, 0) / downNeighbors.length
          );
        } else {
          barycenter.set(id, idx);
        }
      });

      orderedLayersMap.set(
        currRank,
        orderLayerByContainerTree(currIds, barycenter, graph, dummyParents)
      );
    }

    for (let li = sortedRankKeys.length - 2; li >= 0; li--) {
      const nextRank = sortedRankKeys[li + 1];
      const currRank = sortedRankKeys[li];
      const nextPos = new Map<ID, number>();
      orderedLayersMap.get(nextRank)!.forEach((id, idx) => nextPos.set(id, idx));

      const prevPos = new Map<ID, number>();
      if (li - 1 >= 0) {
        orderedLayersMap.get(sortedRankKeys[li - 1])!.forEach((id, idx) => prevPos.set(id, idx));
      }

      const currIds = orderedLayersMap.get(currRank)!;
      const barycenter = new Map<ID, number>();
      currIds.forEach((id, idx) => {
        const downNeighbors = Array.from(layeredAdj.get(id) || []).filter((v) => nextPos.has(v));
        const upNeighbors = Array.from(layeredInAdj.get(id) || []).filter((u) => prevPos.has(u));

        if (downNeighbors.length > 0 && upNeighbors.length > 0) {
          const downAvg =
            downNeighbors.reduce((s, v) => s + nextPos.get(v)!, 0) / downNeighbors.length;
          const upAvg = upNeighbors.reduce((s, u) => s + prevPos.get(u)!, 0) / upNeighbors.length;
          barycenter.set(id, downAvg * 0.8 + upAvg * 0.2);
        } else if (downNeighbors.length > 0) {
          barycenter.set(
            id,
            downNeighbors.reduce((s, v) => s + nextPos.get(v)!, 0) / downNeighbors.length
          );
        } else if (upNeighbors.length > 0) {
          barycenter.set(
            id,
            upNeighbors.reduce((s, u) => s + prevPos.get(u)!, 0) / upNeighbors.length
          );
        } else {
          barycenter.set(id, idx);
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
    const hasDummy = dummyIds.has(leftId) || dummyIds.has(rightId);
    const baseGap = hasDummy ? SECONDARY_GAP / 2 : SECONDARY_GAP;
    return baseGap + boundariesCrossed * boundaryPadPerEdge;
  };

  const sameGroup = (u: ID, v: ID): boolean => {
    const c1 = getContainerChain(u, graph, dummyParents);
    const c2 = getContainerChain(v, graph, dummyParents);
    return c1.length > 0 && c2.length > 0 && c1[0] === c2[0];
  };

  const secondaryPos = CoordinateAssigner.assignBrandesKopf({
    layers: orderedLayerArrays,
    adjList: layeredAdj,
    inAdjList: layeredInAdj,
    dummyIds,
    getBreadth,
    secondaryGap: SECONDARY_GAP,
    getGap,
    sameGroup
  });

  // 5. Filter to placement ranks containing real nodes
  const rawPlacementRanks = isReverse ? [...sortedRankKeys].reverse() : sortedRankKeys;
  const placementRanks = rawPlacementRanks.filter((r) =>
    (orderedLayersMap.get(r) || []).some((id) => !dummyIds.has(id))
  );

  // Compute container spans across placement ranks
  const containerSpan = new Map<ID, { minPIdx: number; maxPIdx: number }>();
  const containerLeaves = new Map<ID, ID[]>();
  const leafPIdx = new Map<ID, number>();

  for (let pIdx = 0; pIdx < placementRanks.length; pIdx++) {
    const rank = placementRanks[pIdx];
    for (const id of orderedLayersMap.get(rank) || []) {
      if (dummyIds.has(id)) continue;
      leafPIdx.set(id, pIdx);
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

  // 6. Container-span clearance pass (respecting full container bounds & nesting)
  const orderedRealLayers = placementRanks.map((r) =>
    (orderedLayersMap.get(r) || []).filter((id) => !dummyIds.has(id))
  );
  const depths = getContainerDepths(graph);
  const spannedContainersDeepestFirst = Array.from(containerSpan.keys()).sort(
    (a, b) => (depths.get(b) || 0) - (depths.get(a) || 0)
  );

  const secPadBefore = isVertical ? CONTAINER_PADDING_X : HEADER_HEIGHT + CONTAINER_PADDING_Y;
  const secPadAfter = isVertical ? CONTAINER_PADDING_X : CONTAINER_PADDING_Y;
  const minContainerSecBreadth = isVertical ? COLLAPSED_WIDTH : 0;

  // Exact outer secondary bounds for a container (recursive so nested padding matches Step 8)
  const getContainerSecBounds = (cId: ID): { left: number; right: number } => {
    let minS = Infinity;
    let maxS = -Infinity;
    for (const childId of directChildrenMap.get(cId) || []) {
      if (containerSpan.has(childId)) {
        const cb = getContainerSecBounds(childId);
        minS = Math.min(minS, cb.left);
        maxS = Math.max(maxS, cb.right);
      } else if (secondaryPos.has(childId)) {
        const s = secondaryPos.get(childId)!;
        minS = Math.min(minS, s);
        maxS = Math.max(maxS, s + getBreadth(childId));
      }
    }
    const left = minS - secPadBefore;
    const right = Math.max(maxS + secPadAfter, left + minContainerSecBreadth);
    return { left, right };
  };

  // Outermost ancestor of `itemId` that is NOT shared with `refChain`
  const getOutermostDiffContainer = (itemId: ID, refChain: ID[]): ID | null => {
    const itemChain = getContainerChain(itemId, graph, dummyParents);
    let common = 0;
    while (
      common < itemChain.length &&
      common < refChain.length &&
      itemChain[common] === refChain[common]
    ) {
      common++;
    }
    return common < itemChain.length ? itemChain[common] : null;
  };

  const getItemOuterBounds = (itemId: ID, refChain: ID[]): { left: number; right: number } => {
    const diffCont = getOutermostDiffContainer(itemId, refChain);
    if (diffCont && containerSpan.has(diffCont)) {
      return getContainerSecBounds(diffCont);
    }
    const s = secondaryPos.get(itemId) ?? 0;
    return { left: s, right: s + getBreadth(itemId) };
  };

const emptyDummyParents = new Map<ID, ID | null>();

  for (let iter = 0; iter < 3; iter++) {
    for (const cId of spannedContainersDeepestFirst) {
      const span = containerSpan.get(cId)!;
      const leaves = containerLeaves.get(cId)!;
      const leafSet = new Set(leaves);
      const cChain = [...getContainerChain(cId, graph, emptyDummyParents), cId];

      // 6a. Push cId right if any preceding node or sibling container intrudes
      let pushC = 0;
      let bounds = getContainerSecBounds(cId);

      for (let pIdx = span.minPIdx; pIdx <= span.maxPIdx; pIdx++) {
        const layer = orderedRealLayers[pIdx];
        const firstIdx = layer.findIndex((id) => leafSet.has(id));
        if (firstIdx <= 0) continue;

        for (let i = 0; i < firstIdx; i++) {
          const u = layer[i];
          const uBounds = getItemOuterBounds(u, cChain);
          pushC = Math.max(pushC, uBounds.right + SECONDARY_GAP - bounds.left);
        }
      }

      if (pushC > 0) {
        for (const id of leaves) {
          secondaryPos.set(id, (secondaryPos.get(id) ?? 0) + pushC);
        }
        bounds = getContainerSecBounds(cId);
      }

      // 6b. Push any succeeding nodes / sibling containers right if cId intrudes
      const processedDiffContainers = new Set<ID>();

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
          const diffCont = getOutermostDiffContainer(v, cChain);

          if (diffCont && containerSpan.has(diffCont)) {
            if (!processedDiffContainers.has(diffCont)) {
              processedDiffContainers.add(diffCont);
              const vBounds = getContainerSecBounds(diffCont);
              if (vBounds.left < minAllowed) {
                const shift = minAllowed - vBounds.left;
                for (const dLeaf of containerLeaves.get(diffCont) || []) {
                  secondaryPos.set(dLeaf, (secondaryPos.get(dLeaf) ?? 0) + shift);
                }
              }
            }
            const updatedBounds = getContainerSecBounds(diffCont);
            minAllowed = Math.max(minAllowed, updatedBounds.right + SECONDARY_GAP);
          } else {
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
  }

  // 6.5. Container-local secondary compaction (deepest-first)
  // Moves children strictly within their post-Step-6 container span so external
  // collision guarantees stay intact while eliminating internal horizontal voids.
  for (const cId of spannedContainersDeepestFirst) {
    const directChildren = (directChildrenMap.get(cId) || []).filter(
      (id) => containerSpan.has(id) || secondaryPos.has(id)
    );
    if (directChildren.length <= 1) continue;

    const getChildBounds = (d: ID): { left: number; right: number } => {
      if (containerSpan.has(d)) return getContainerSecBounds(d);
      const s = secondaryPos.get(d)!;
      return { left: s, right: s + getBreadth(d) };
    };

    const getChildSpan = (d: ID): { minPIdx: number; maxPIdx: number } => {
      if (containerSpan.has(d)) return containerSpan.get(d)!;
      const p = leafPIdx.get(d)!;
      return { minPIdx: p, maxPIdx: p };
    };

    const shiftChild = (d: ID, delta: number) => {
      if (Math.abs(delta) < 1e-6) return;
      if (containerSpan.has(d)) {
        for (const leaf of containerLeaves.get(d) || []) {
          secondaryPos.set(leaf, (secondaryPos.get(leaf) ?? 0) + delta);
        }
      } else {
        secondaryPos.set(d, (secondaryPos.get(d) ?? 0) + delta);
      }
    };

    let origMinS = Infinity;
    let origMaxS = -Infinity;
    for (const d of directChildren) {
      const b = getChildBounds(d);
      origMinS = Math.min(origMinS, b.left);
      origMaxS = Math.max(origMaxS, b.right);
    }

    const getFreeRangeForGroup = (groupSet: Set<ID>) => {
      let minDelta = -Infinity;
      let maxDelta = Infinity;
      for (const d of groupSet) {
        const b = getChildBounds(d);
        const span = getChildSpan(d);
        minDelta = Math.max(minDelta, origMinS - b.left);
        maxDelta = Math.min(maxDelta, origMaxS - b.right);

        for (const sib of directChildren) {
          if (groupSet.has(sib)) continue;
          const sibSpan = getChildSpan(sib);
          if (sibSpan.maxPIdx < span.minPIdx || sibSpan.minPIdx > span.maxPIdx) continue;
          const sibB = getChildBounds(sib);
          if (sibB.right <= b.left + 1e-6) {
            minDelta = Math.max(minDelta, sibB.right + SECONDARY_GAP - b.left);
          } else if (sibB.left >= b.right - 1e-6) {
            maxDelta = Math.min(maxDelta, sibB.left - SECONDARY_GAP - b.right);
          }
        }
      }
      return { minDelta, maxDelta };
    };

    const directChildSet = new Set(directChildren);
    const resolveToDirectChild = (entityId: ID): ID | null => {
      let curr: ID | null = entityId;
      while (curr) {
        if (directChildSet.has(curr)) return curr;
        curr = graph.nodes[curr]?.parentId ?? graph.containers[curr]?.parentId ?? null;
      }
      return null;
    };

    const intraAdj = new Map<ID, Set<ID>>();
    for (const d of directChildren) intraAdj.set(d, new Set());
    for (const e of componentEdges) {
      const a = resolveToDirectChild(e.sourceId);
      const b = resolveToDirectChild(e.targetId);
      if (a && b && a !== b) {
        intraAdj.get(a)!.add(b);
        intraAdj.get(b)!.add(a);
      }
    }

    // 6.5a. Align nodes/sub-containers toward their intra-container neighbors
    for (let pass = 0; pass < 2; pass++) {
      for (const d of directChildren) {
        const neighbors = Array.from(intraAdj.get(d) || []);
        if (neighbors.length === 0) continue;

        const avgNeighborCenter =
          neighbors.reduce((sum, n) => {
            const nb = getChildBounds(n);
            return sum + (nb.left + nb.right) / 2;
          }, 0) / neighbors.length;

        const b = getChildBounds(d);
        const desiredDelta = avgNeighborCenter - (b.left + b.right) / 2;
        const { minDelta, maxDelta } = getFreeRangeForGroup(new Set([d]));
        if (minDelta <= maxDelta) {
          shiftChild(d, Math.max(minDelta, Math.min(maxDelta, desiredDelta)));
        }
      }
    }

    // 6.5b. Pull disconnected intra-container components inward toward the main component
    const visitedComp = new Set<ID>();
    const intraComps: ID[][] = [];
    for (const d of directChildren) {
      if (visitedComp.has(d)) continue;
      const comp: ID[] = [];
      const queue: ID[] = [d];
      visitedComp.add(d);
      while (queue.length > 0) {
        const curr = queue.shift()!;
        comp.push(curr);
        for (const nxt of intraAdj.get(curr) || []) {
          if (!visitedComp.has(nxt)) {
            visitedComp.add(nxt);
            queue.push(nxt);
          }
        }
      }
      intraComps.push(comp);
    }

    if (intraComps.length > 1) {
      const compSize = (comp: ID[]) =>
        comp.reduce(
          (sum, id) =>
            sum + (containerSpan.has(id) ? containerLeaves.get(id)?.length || 1 : 1),
          0
        );
      intraComps.sort((a, b) => compSize(b) - compSize(a));
      const anchorComp = intraComps[0];

      const getGroupCenter = (comp: ID[]) => {
        let minL = Infinity;
        let maxR = -Infinity;
        for (const id of comp) {
          const b = getChildBounds(id);
          minL = Math.min(minL, b.left);
          maxR = Math.max(maxR, b.right);
        }
        return (minL + maxR) / 2;
      };

      const anchorCenter = getGroupCenter(anchorComp);
      const others = intraComps
        .slice(1)
        .sort(
          (a, b) =>
            Math.abs(getGroupCenter(a) - anchorCenter) -
            Math.abs(getGroupCenter(b) - anchorCenter)
        );

      for (const comp of others) {
        const desiredDelta = anchorCenter - getGroupCenter(comp);
        const { minDelta, maxDelta } = getFreeRangeForGroup(new Set(comp));
        if (minDelta <= maxDelta) {
          const clamped = Math.max(minDelta, Math.min(maxDelta, desiredDelta));
          for (const id of comp) {
            shiftChild(id, clamped);
          }
        }
      }
    }
  }

// 6.6a. Pull root-level nodes toward their connected neighbors within free rank space
  const rootAdj = new Map<ID, Set<ID>>();
  for (const pIdxLayers of orderedRealLayers) {
    for (const id of pIdxLayers) rootAdj.set(id, new Set());
  }
  for (const e of componentEdges) {
    if (rootAdj.has(e.sourceId) && rootAdj.has(e.targetId)) {
      rootAdj.get(e.sourceId)!.add(e.targetId);
      rootAdj.get(e.targetId)!.add(e.sourceId);
    }
  }

  for (let pass = 0; pass < 2; pass++) {
    for (let pIdx = 0; pIdx < orderedRealLayers.length; pIdx++) {
      const layer = orderedRealLayers[pIdx];
      for (let i = 0; i < layer.length; i++) {
        const id = layer[i];
        if (getContainerChain(id, graph, dummyParents).length > 0) continue;
        const neighbors = Array.from(rootAdj.get(id) || []);
        if (neighbors.length === 0) continue;

        const curLeft = secondaryPos.get(id)!;
        const w = getBreadth(id);

        const targetCenter =
          neighbors.reduce((sum, n) => {
            const ns = secondaryPos.get(n)!;
            return sum + ns + getBreadth(n) / 2;
          }, 0) / neighbors.length;

        let minLeft = -Infinity;
        let maxRight = Infinity;

        if (i > 0) {
          const leftOuter = getItemOuterBounds(layer[i - 1], []);
          minLeft = Math.max(minLeft, leftOuter.right + SECONDARY_GAP);
        }
        if (i < layer.length - 1) {
          const rightOuter = getItemOuterBounds(layer[i + 1], []);
          maxRight = Math.min(maxRight, rightOuter.left - SECONDARY_GAP);
        }

        // Also respect any pass-through container spanning this rank
        for (const cId of spannedContainersDeepestFirst) {
          const span = containerSpan.get(cId)!;
          if (pIdx < span.minPIdx || pIdx > span.maxPIdx) continue;
          const cb = getContainerSecBounds(cId);
          if (cb.right <= curLeft + 1e-6) {
            minLeft = Math.max(minLeft, cb.right + SECONDARY_GAP);
          } else if (cb.left >= curLeft + w - 1e-6) {
            maxRight = Math.min(maxRight, cb.left - SECONDARY_GAP);
          }
        }

        if (minLeft <= maxRight - w) {
          const desiredLeft = targetCenter - w / 2;
          secondaryPos.set(id, Math.max(minLeft, Math.min(maxRight - w, desiredLeft)));
        }
      }
    }
  }

  // 6.6b. Collapse empty secondary-axis bands across the entire component
  const MAX_BAND_GAP = SECONDARY_GAP * 2;
  const occupiedIntervals: Array<{ left: number; right: number }> = [];

  for (const pIdxLayers of orderedRealLayers) {
    for (const id of pIdxLayers) {
      const s = secondaryPos.get(id)!;
      occupiedIntervals.push({ left: s, right: s + getBreadth(id) });
    }
  }
  for (const cId of spannedContainersDeepestFirst) {
    occupiedIntervals.push(getContainerSecBounds(cId));
  }

  if (occupiedIntervals.length > 0) {
    occupiedIntervals.sort((a, b) => a.left - b.left);
    const bands: Array<{ left: number; right: number }> = [{ ...occupiedIntervals[0] }];
    for (let i = 1; i < occupiedIntervals.length; i++) {
      const cur = occupiedIntervals[i];
      const last = bands[bands.length - 1];
      if (cur.left <= last.right + MAX_BAND_GAP) {
        last.right = Math.max(last.right, cur.right);
      } else {
        bands.push({ ...cur });
      }
    }

    if (bands.length > 1) {
      const bandShifts: number[] = [0];
      let cumShift = 0;
      for (let i = 1; i < bands.length; i++) {
        cumShift += bands[i].left - bands[i - 1].right - MAX_BAND_GAP;
        bandShifts.push(cumShift);
      }

      for (const pIdxLayers of orderedRealLayers) {
        for (const id of pIdxLayers) {
          const s = secondaryPos.get(id)!;
          let bIdx = bands.length - 1;
          for (let i = 0; i < bands.length; i++) {
            if (s >= bands[i].left - 1e-6 && s <= bands[i].right + 1e-6) {
              bIdx = i;
              break;
            }
          }
          if (bandShifts[bIdx] > 0) {
            secondaryPos.set(id, s - bandShifts[bIdx]);
          }
        }
      }
    }
  }

  // 7. Primary-axis layout with overlap-aware header/padding reservation
  const nodeBoxMap = new Map<ID, LocalBox>();
  const containerBoxMap = new Map<ID, LocalBox>();
  let curPrimary = 0;
  let prevPrimaryBottom = 0;

  interface RankBorderItem {
    left: number;
    right: number;
    extra: number;
  }

  const getBorderItemsForRank = (pIdx: number, isStart: boolean): RankBorderItem[] => {
    const items: RankBorderItem[] = [];
    const perLevelExtra = isStart
      ? isVertical
        ? HEADER_HEIGHT + CONTAINER_PADDING_Y
        : CONTAINER_PADDING_X
      : isVertical
      ? CONTAINER_PADDING_Y
      : CONTAINER_PADDING_X;

    for (const id of orderedRealLayers[pIdx]) {
      const chain = getContainerChain(id, graph, dummyParents);
      let count = 0;
      let outerMatched: ID | null = null;
      for (const cId of chain) {
        const span = containerSpan.get(cId);
        const matches = isStart ? span?.minPIdx === pIdx : span?.maxPIdx === pIdx;
        if (matches) {
          count++;
          if (!outerMatched) outerMatched = cId;
        }
      }
      if (outerMatched) {
        const cb = getContainerSecBounds(outerMatched);
        items.push({ left: cb.left, right: cb.right, extra: count * perLevelExtra });
      } else {
        const s = secondaryPos.get(id) ?? 0;
        items.push({ left: s, right: s + getBreadth(id), extra: 0 });
      }
    }
    return items;
  };

  let prevEndItems: RankBorderItem[] = [];
  const CONTAINER_BORDER_GAP = 24;

  for (let pIdx = 0; pIdx < placementRanks.length; pIdx++) {
    const entities = orderedRealLayers[pIdx];
    const currStartItems = getBorderItemsForRank(pIdx, true);

    if (pIdx > 0) {
      let requiredGap = PRIMARY_GAP;
      for (const prevItem of prevEndItems) {
        for (const currItem of currStartItems) {
          if (
            prevItem.left < currItem.right + SECONDARY_GAP &&
            prevItem.right + SECONDARY_GAP > currItem.left
          ) {
            requiredGap = Math.max(
              requiredGap,
              prevItem.extra + currItem.extra + CONTAINER_BORDER_GAP
            );
          }
        }
      }
      curPrimary = prevPrimaryBottom + requiredGap;
    }

    let hasSingleColumnContainerInLR = false;
    for (const id of entities) {
      for (const cId of getContainerChain(id, graph, dummyParents)) {
        const span = containerSpan.get(cId);
        if (!isVertical && span?.minPIdx === pIdx && span?.maxPIdx === pIdx) {
          hasSingleColumnContainerInLR = true;
        }
      }
    }

    let maxPrimaryBreadth = hasSingleColumnContainerInLR
      ? Math.max(0, COLLAPSED_WIDTH - CONTAINER_PADDING_X * 2)
      : 0;

    for (const id of entities) {
      const dim = getLeafDim(id);
      const pb = isVertical ? dim.height : dim.width;
      const sPos = secondaryPos.get(id) ?? 0;

      const box: LocalBox = {
        id,
        localX: isVertical ? sPos : curPrimary,
        localY: isVertical ? curPrimary : sPos,
        width: dim.width,
        height: dim.height
      };

      if (graph.containers[id]) {
        containerBoxMap.set(id, box);
      } else {
        nodeBoxMap.set(id, box);
      }

      maxPrimaryBreadth = Math.max(maxPrimaryBreadth, pb);
    }

    prevPrimaryBottom = curPrimary + maxPrimaryBreadth;
    prevEndItems = getBorderItemsForRank(pIdx, false);
  }

  // 8. Wrap expanded non-empty containers in this component (deepest-first)
  for (const cId of spannedContainersDeepestFirst) {
    const childIds = directChildrenMap.get(cId) || [];
    if (childIds.length === 0) continue;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const childId of childIds) {
      const box = nodeBoxMap.get(childId) || containerBoxMap.get(childId);
      if (!box) continue;
      minX = Math.min(minX, box.localX);
      minY = Math.min(minY, box.localY);
      maxX = Math.max(maxX, box.localX + box.width);
      maxY = Math.max(maxY, box.localY + box.height);
    }

    if (!Number.isFinite(minX)) continue;

    containerBoxMap.set(cId, {
      id: cId,
      localX: minX - CONTAINER_PADDING_X,
      localY: minY - HEADER_HEIGHT - CONTAINER_PADDING_Y,
      width: Math.max(maxX - minX + CONTAINER_PADDING_X * 2, COLLAPSED_WIDTH),
      height: maxY - minY + HEADER_HEIGHT + CONTAINER_PADDING_Y * 2
    });
  }

  // 9. Normalize the entire component (leaves + wrapped containers) to start at (0, 0)
  const allBoxes = [...nodeBoxMap.values(), ...containerBoxMap.values()];
  const compMinX = Math.min(...allBoxes.map((b) => b.localX), 0);
  const compMinY = Math.min(...allBoxes.map((b) => b.localY), 0);

  for (const b of allBoxes) {
    b.localX -= compMinX;
    b.localY -= compMinY;
  }

  const overallW = Math.max(...allBoxes.map((b) => b.localX + b.width), 0);
  const overallH = Math.max(...allBoxes.map((b) => b.localY + b.height), 0);

  return {
    width: overallW,
    height: overallH,
    nodeBoxes: Array.from(nodeBoxMap.values()),
    containerBoxes: Array.from(containerBoxMap.values())
  };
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
  edges: Array<{ sourceId: ID; targetId: ID }>,
  graph: LogicalGraph
): ID[][] {
  const nodeSet = new Set(nodeIds);
  const undirected = new Map<ID, ID[]>();
  for (const id of nodeIds) undirected.set(id, []);

  for (const e of edges) {
    if (!nodeSet.has(e.sourceId) || !nodeSet.has(e.targetId)) continue;
    undirected.get(e.sourceId)!.push(e.targetId);
    undirected.get(e.targetId)!.push(e.sourceId);
  }

  // Keep leaves sharing an outermost root container in the same component
  const emptyDummyParents = new Map<ID, ID | null>();
  const byRootContainer = new Map<ID, ID[]>();
  for (const id of nodeIds) {
    const chain = getContainerChain(id, graph, emptyDummyParents);
    if (chain.length > 0) {
      const rootCont = chain[0];
      if (!byRootContainer.has(rootCont)) byRootContainer.set(rootCont, []);
      byRootContainer.get(rootCont)!.push(id);
    }
  }
  for (const group of byRootContainer.values()) {
    for (let i = 1; i < group.length; i++) {
      undirected.get(group[0])!.push(group[i]);
      undirected.get(group[i])!.push(group[0]);
    }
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
  let up: ID | null = entityId;
  while (up) {
    if (flowLeafSet.has(up)) return up;
    up = graph.nodes[up]?.parentId ?? graph.containers[up]?.parentId ?? null;
  }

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
  return chain.reverse();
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
