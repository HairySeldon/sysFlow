// packages/core/src/layout/sugiyama/CrossingMinimizer.ts

import { ID, LogicalGraph } from '../../models';

export class CrossingMinimizer {
  public static minimizeCrossings(
    layeredNodes: Map<number, ID[]>,
    adjList: Map<ID, Set<ID>>,
    iterations: number = 6,
    graph?: LogicalGraph
  ): Map<number, ID[]> {
    const sortedLayers = Array.from(layeredNodes.keys()).sort((a, b) => a - b);
    if (sortedLayers.length <= 1) return layeredNodes;

    const inAdjList = new Map<ID, Set<ID>>();
    for (const [src, targets] of adjList.entries()) {
      for (const tgt of targets) {
        if (!inAdjList.has(tgt)) inAdjList.set(tgt, new Set());
        inAdjList.get(tgt)!.add(src);
      }
    }

    const cloneLayers = (src: Map<number, ID[]>) => {
      const copy = new Map<number, ID[]>();
      for (const [layer, nodes] of src.entries()) copy.set(layer, [...nodes]);
      return copy;
    };

    const runSweeps = (state: Map<number, ID[]>, passes: number) => {
      for (let iter = 0; iter < passes; iter++) {
        // Forward sweep
        for (let i = 1; i < sortedLayers.length; i++) {
          const prev = state.get(sortedLayers[i - 1])!;
          const curr = state.get(sortedLayers[i])!;
          const prevOrder = new Map<ID, number>();
          prev.forEach((id, idx) => prevOrder.set(id, idx));

          CrossingMinimizer.sortLayerNodes(curr, inAdjList, prevOrder, graph);
          CrossingMinimizer.transposeLayer(curr, prevOrder, inAdjList, true, graph);
        }

        // Backward sweep
        for (let i = sortedLayers.length - 2; i >= 0; i--) {
          const next = state.get(sortedLayers[i + 1])!;
          const curr = state.get(sortedLayers[i])!;
          const nextOrder = new Map<ID, number>();
          next.forEach((id, idx) => nextOrder.set(id, idx));

          CrossingMinimizer.sortLayerNodes(curr, adjList, nextOrder, graph);
          CrossingMinimizer.transposeLayer(curr, nextOrder, adjList, false, graph);
        }
      }
    };

    let best = cloneLayers(layeredNodes);
    let bestCrossings = CrossingMinimizer.countTotalCrossings(best, sortedLayers, adjList);
    if (bestCrossings === 0) return best;

    const working = cloneLayers(best);
    runSweeps(working, iterations);

    const workingCrossings = CrossingMinimizer.countTotalCrossings(working, sortedLayers, adjList);
    if (workingCrossings < bestCrossings) {
      best = cloneLayers(working);
      bestCrossings = workingCrossings;
    }

    if (bestCrossings === 0) return best;

    // Escape symmetric crossing plateaus (e.g. [2,3,4] / [5,6,7]) by testing
    // equal-crossing adjacent swaps and re-converging.
    for (let li = 0; li < sortedLayers.length && bestCrossings > 0; li++) {
      const layerKey = sortedLayers[li];
      const baseNodes = best.get(layerKey)!;

      for (let j = 0; j < baseNodes.length - 1 && bestCrossings > 0; j++) {
        if (!CrossingMinimizer.canSwap(baseNodes[j], baseNodes[j + 1], graph)) continue;

        const candidate = cloneLayers(best);
        const candLayer = candidate.get(layerKey)!;
        [candLayer[j], candLayer[j + 1]] = [candLayer[j + 1], candLayer[j]];

        // Only explore swaps that don't immediately worsen crossings vs best
        const beforeFlip = CrossingMinimizer.countLocalCrossings(best, sortedLayers, li, adjList, inAdjList);
        const afterFlip = CrossingMinimizer.countLocalCrossings(candidate, sortedLayers, li, adjList, inAdjList);
        if (afterFlip > beforeFlip) continue;

        runSweeps(candidate, 4);
        const candCrossings = CrossingMinimizer.countTotalCrossings(candidate, sortedLayers, adjList);
        if (candCrossings < bestCrossings) {
          best = cloneLayers(candidate);
          bestCrossings = candCrossings;
          li = -1; // restart exploration from improved state
          break;
        }
      }
    }

    return best;
  }

  private static canSwap(a: ID, b: ID, graph?: LogicalGraph): boolean {
    if (!graph || Object.keys(graph.containers).length === 0) return true;
    const parentA = graph.nodes[a]?.parentId ?? graph.containers[a]?.parentId ?? null;
    const parentB = graph.nodes[b]?.parentId ?? graph.containers[b]?.parentId ?? null;
    return parentA === parentB;
  }

  private static transposeLayer(
    layerNodes: ID[],
    neighborOrder: Map<ID, number>,
    connections: Map<ID, Set<ID>>,
    _isForward: boolean,
    graph?: LogicalGraph
  ) {
    let improved = true;
    while (improved) {
      improved = false;
      for (let i = 0; i < layerNodes.length - 1; i++) {
        const u = layerNodes[i];
        const v = layerNodes[i + 1];
        if (!CrossingMinimizer.canSwap(u, v, graph)) continue;

        const cBefore = CrossingMinimizer.pairCrossings(u, v, connections, neighborOrder);
        const cAfter = CrossingMinimizer.pairCrossings(v, u, connections, neighborOrder);
        if (cAfter < cBefore) {
          layerNodes[i] = v;
          layerNodes[i + 1] = u;
          improved = true;
        }
      }
    }
  }

  private static pairCrossings(
    leftNode: ID,
    rightNode: ID,
    connections: Map<ID, Set<ID>>,
    neighborOrder: Map<ID, number>
  ): number {
    const leftNeighbors: number[] = [];
    for (const n of connections.get(leftNode) || []) {
      const idx = neighborOrder.get(n);
      if (idx !== undefined) leftNeighbors.push(idx);
    }
    const rightNeighbors: number[] = [];
    for (const n of connections.get(rightNode) || []) {
      const idx = neighborOrder.get(n);
      if (idx !== undefined) rightNeighbors.push(idx);
    }

    let crossings = 0;
    for (const ln of leftNeighbors) {
      for (const rn of rightNeighbors) {
        if (ln > rn) crossings++;
      }
    }
    return crossings;
  }

  private static countLocalCrossings(
    layers: Map<number, ID[]>,
    sortedLayers: number[],
    layerIdx: number,
    adjList: Map<ID, Set<ID>>,
    inAdjList: Map<ID, Set<ID>>
  ): number {
    let total = 0;
    if (layerIdx > 0) {
      total += CrossingMinimizer.countBilayerCrossings(
        layers.get(sortedLayers[layerIdx - 1])!,
        layers.get(sortedLayers[layerIdx])!,
        adjList
      );
    }
    if (layerIdx < sortedLayers.length - 1) {
      total += CrossingMinimizer.countBilayerCrossings(
        layers.get(sortedLayers[layerIdx])!,
        layers.get(sortedLayers[layerIdx + 1])!,
        adjList
      );
    }
    void inAdjList;
    return total;
  }

  public static countTotalCrossings(
    layers: Map<number, ID[]>,
    sortedLayers: number[],
    adjList: Map<ID, Set<ID>>
  ): number {
    let total = 0;
    for (let i = 0; i < sortedLayers.length - 1; i++) {
      total += CrossingMinimizer.countBilayerCrossings(
        layers.get(sortedLayers[i])!,
        layers.get(sortedLayers[i + 1])!,
        adjList
      );
    }
    return total;
  }

  private static countBilayerCrossings(
    upper: ID[],
    lower: ID[],
    adjList: Map<ID, Set<ID>>
  ): number {
    const lowerPos = new Map<ID, number>();
    lower.forEach((id, idx) => lowerPos.set(id, idx));

    const edges: Array<[number, number]> = [];
    upper.forEach((u, uIdx) => {
      for (const v of adjList.get(u) || []) {
        const vIdx = lowerPos.get(v);
        if (vIdx !== undefined) edges.push([uIdx, vIdx]);
      }
    });

    edges.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));

    let crossings = 0;
    for (let i = 0; i < edges.length; i++) {
      for (let j = i + 1; j < edges.length; j++) {
        if (edges[j][1] < edges[i][1]) crossings++;
      }
    }
    return crossings;
  }

  private static sortLayerNodes(
    nodes: ID[],
    connections: Map<ID, Set<ID>>,
    neighborIndices: Map<ID, number>,
    graph?: LogicalGraph
  ) {
    const currentIndices = new Map<ID, number>();
    nodes.forEach((id, idx) => currentIndices.set(id, idx));

    if (!graph || Object.keys(graph.containers).length === 0) {
      const barys = new Map<ID, number>();
      for (const id of nodes) {
        barys.set(id, CrossingMinimizer.getBarycenter(id, connections, neighborIndices, currentIndices.get(id)!));
      }
      nodes.sort((a, b) => (barys.get(a)! - barys.get(b)!) || (currentIndices.get(a)! - currentIndices.get(b)!));
      return;
    }

    const nodeBarycenters = new Map<ID, number>();
    for (const id of nodes) {
      nodeBarycenters.set(
        id,
        CrossingMinimizer.getBarycenter(id, connections, neighborIndices, currentIndices.get(id)!)
      );
    }

    const containerSums = new Map<ID, number>();
    const containerCounts = new Map<ID, number>();

    for (const id of nodes) {
      const b = nodeBarycenters.get(id) ?? 0;
      let curr = graph.nodes[id]?.parentId ?? graph.containers[id]?.parentId;
      while (curr) {
        containerSums.set(curr, (containerSums.get(curr) || 0) + b);
        containerCounts.set(curr, (containerCounts.get(curr) || 0) + 1);
        curr = graph.containers[curr]?.parentId;
      }
    }

    const getBary = (id: ID): number => {
      if (graph.containers[id]) {
        const count = containerCounts.get(id) || 0;
        return count === 0 ? 0 : (containerSums.get(id) || 0) / count;
      }
      return nodeBarycenters.get(id) ?? 0;
    };

    nodes.sort((a, b) => {
      const pathA = CrossingMinimizer.getAncestorPath(a, graph);
      const pathB = CrossingMinimizer.getAncestorPath(b, graph);

      let idx = 0;
      while (idx < pathA.length && idx < pathB.length && pathA[idx] === pathB[idx]) {
        idx++;
      }

      const itemA = pathA[idx] ?? a;
      const itemB = pathB[idx] ?? b;

      const diff = getBary(itemA) - getBary(itemB);
      if (Math.abs(diff) > 1e-5) return diff;

      return (currentIndices.get(a)! - currentIndices.get(b)!) || itemA.localeCompare(itemB);
    });
  }

  private static getAncestorPath(id: ID, graph: LogicalGraph): ID[] {
    const path: ID[] = [id];
    let curr = graph.nodes[id]?.parentId ?? graph.containers[id]?.parentId;
    while (curr) {
      path.unshift(curr);
      curr = graph.containers[curr]?.parentId;
    }
    return path;
  }

  private static getBarycenter(
    nodeId: ID,
    connections: Map<ID, Set<ID>>,
    neighborIndices: Map<ID, number>,
    fallbackIndex: number
  ): number {
    const neighbors = connections.get(nodeId);
    if (!neighbors || neighbors.size === 0) return fallbackIndex;

    let sum = 0;
    let count = 0;
    for (const neighbor of neighbors) {
      if (neighborIndices.has(neighbor)) {
        sum += neighborIndices.get(neighbor)!;
        count++;
      }
    }

    return count === 0 ? fallbackIndex : sum / count;
  }
}
