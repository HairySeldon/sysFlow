// packages/core/src/layout/sugiyama/CoordinateAssigner.ts

import { ID, LogicalGraph } from '../../models';
import { NodeLayoutResult } from '../LayoutEngine';

export interface BrandesKopfOptions {
  layers: ID[][];
  adjList: Map<ID, Set<ID>>;
  inAdjList: Map<ID, Set<ID>>;
  dummyIds: Set<ID>;
  getBreadth: (id: ID) => number;
  secondaryGap: number;
  getGap?: (leftId: ID, rightId: ID) => number;
}

export class CoordinateAssigner {
  /**
   * Brandes-Kopf secondary-axis coordinate assignment.
   * Returns top-left secondary-axis coordinates for every node (including dummies).
   */
  public static assignBrandesKopf(opts: BrandesKopfOptions): Map<ID, number> {
    const { layers, adjList, inAdjList, dummyIds, getBreadth, secondaryGap, getGap } = opts;
    const result = new Map<ID, number>();
    if (layers.length === 0) return result;

    // Precompute posInLayer and mark type-1 conflicts (non-inner edges crossing inner dummy segments)
    const posInLayer = new Map<ID, number>();
    layers.forEach((layer) => layer.forEach((id, idx) => posInLayer.set(id, idx)));

    const isInnerEdge = (u: ID, v: ID) => dummyIds.has(u) && dummyIds.has(v);
    const conflicts = new Set<string>();

    for (let i = 0; i < layers.length - 1; i++) {
      const upper = layers[i];
      const lower = layers[i + 1];
      let k0 = 0;
      let l = 0;

      for (let l1 = 0; l1 < lower.length; l1++) {
        const v1 = lower[l1];
        let innerUpper: ID | null = null;
        if (dummyIds.has(v1)) {
          for (const u of inAdjList.get(v1) || []) {
            if (isInnerEdge(u, v1)) {
              innerUpper = u;
              break;
            }
          }
        }

        if (l1 === lower.length - 1 || innerUpper !== null) {
          const k1 = innerUpper !== null ? posInLayer.get(innerUpper)! : upper.length - 1;
          for (let lIdx = l; lIdx <= l1; lIdx++) {
            const v = lower[lIdx];
            for (const u of inAdjList.get(v) || []) {
              const k = posInLayer.get(u);
              if (k === undefined) continue;
              if ((k < k0 || k > k1) && !isInnerEdge(u, v)) {
                conflicts.add(`${u}->${v}`);
              }
            }
          }
          l = l1 + 1;
          k0 = k1;
        }
      }
    }

    const hasConflict = (u: ID, v: ID) => conflicts.has(`${u}->${v}`) || conflicts.has(`${v}->${u}`);

    const getSeparation = (leftId: ID, rightId: ID) => {
      const gap = getGap ? getGap(leftId, rightId) : secondaryGap;
      return getBreadth(leftId) / 2 + gap + getBreadth(rightId) / 2;
    };

    const runPass = (vDir: 'down' | 'up', hDir: 'left' | 'right'): Map<ID, number> => {
      const orderedLayers = vDir === 'down' ? [...layers] : [...layers].reverse();
      const orientedLayers = hDir === 'left' ? orderedLayers : orderedLayers.map((l) => [...l].reverse());
      const refNeighbors = vDir === 'down' ? inAdjList : adjList;

      const localPos = new Map<ID, number>();
      const layerOf = new Map<ID, number>();
      orientedLayers.forEach((layer, li) => {
        layer.forEach((id, idx) => {
          localPos.set(id, idx);
          layerOf.set(id, li);
        });
      });

      const root = new Map<ID, ID>();
      const align = new Map<ID, ID>();
      for (const layer of orientedLayers) {
        for (const id of layer) {
          root.set(id, id);
          align.set(id, id);
        }
      }

      // 1. Vertical alignment (median neighbor pairing)
      for (let li = 1; li < orientedLayers.length; li++) {
        const prevLayerSet = new Set(orientedLayers[li - 1]);
        let r = -1;

        for (const v of orientedLayers[li]) {
          const neighbors = Array.from(refNeighbors.get(v) || [])
            .filter((u) => prevLayerSet.has(u))
            .sort((a, b) => localPos.get(a)! - localPos.get(b)!);

          const d = neighbors.length;
          if (d === 0) continue;

          const m1 = Math.floor((d - 1) / 2);
          const m2 = Math.floor(d / 2);
          const medians = m1 === m2 ? [m1] : [m1, m2];

          for (const mIdx of medians) {
            const u = neighbors[mIdx];
            const posU = localPos.get(u)!;
            if (align.get(v) === v && !hasConflict(u, v) && r < posU) {
              align.set(u, v);
              root.set(v, root.get(u)!);
              align.set(v, root.get(v)!);
              r = posU;
              break;
            }
          }
        }
      }

      // 2. Horizontal compaction (non-negative shifts guarantee zero collisions)
      const sink = new Map<ID, ID>();
      const shift = new Map<ID, number>();
      const blockX = new Map<ID, number>();
      const blockEdges = new Map<ID, Set<ID>>(); // leftRoot -> rightRoots

      for (const layer of orientedLayers) {
        for (const id of layer) {
          sink.set(id, id);
          shift.set(id, Infinity);
          if (root.get(id) === id) blockEdges.set(id, new Set());
        }
      }

      const placeBlock = (v: ID) => {
        if (blockX.has(v)) return;
        blockX.set(v, 0);
        let w: ID = v;
        do {
          const posW = localPos.get(w)!;
          if (posW > 0) {
            const pred = orientedLayers[layerOf.get(w)!][posW - 1];
            const u = root.get(pred)!;
            placeBlock(u);

            if (sink.get(v) === v) {
              sink.set(v, sink.get(u)!);
            }
            const sep = getSeparation(pred, w);
            blockX.set(v, Math.max(blockX.get(v)!, blockX.get(u)! + sep));
            if (u !== v) blockEdges.get(u)!.add(v);
          }
          w = align.get(w)!;
        } while (w !== v);
      };

      for (const layer of orientedLayers) {
        for (const id of layer) {
          if (root.get(id) === id) placeBlock(id);
        }
      }

      // Pull blocks toward their right neighbors in reverse topological order
      const allRoots = Array.from(blockEdges.keys());
      const visited = new Set<ID>();
      const topoOrder: ID[] = [];
      const dfsTopo = (rId: ID) => {
        if (visited.has(rId)) return;
        visited.add(rId);
        for (const next of blockEdges.get(rId) || []) dfsTopo(next);
        topoOrder.push(rId); // post-order = reverse topological order
      };
      for (const rId of allRoots) dfsTopo(rId);

      for (const rId of topoOrder) {
        if (blockEdges.get(rId)!.size === 0) continue;
        // Find tightest allowable rightward pull across all nodes in block rId
        let minRoom = Infinity;
        let w: ID = rId;
        do {
          const layerArr = orientedLayers[layerOf.get(w)!];
          const posW = localPos.get(w)!;
          if (posW < layerArr.length - 1) {
            const succ = layerArr[posW + 1];
            const succRoot = root.get(succ)!;
            if (succRoot !== rId) {
              const room = blockX.get(succRoot)! - blockX.get(rId)! - getSeparation(w, succ);
              minRoom = Math.min(minRoom, room);
            }
          }
          w = align.get(w)!;
        } while (w !== rId);

        if (minRoom > 0 && Number.isFinite(minRoom)) {
          // Only pull isolated/sink-free roots so aligned chains don't pull apart
          if (sink.get(rId) !== rId || allRoots.every((other) => !blockEdges.get(other)!.has(rId))) {
            blockX.set(rId, blockX.get(rId)! + minRoom);
          }
        }
      }

      const centers = new Map<ID, number>();
      for (const layer of orientedLayers) {
        for (const id of layer) {
          const cx = blockX.get(root.get(id)!)!;
          centers.set(id, hDir === 'left' ? cx : -cx);
        }
      }
      return centers;
    };

    const layouts: Array<{ centers: Map<ID, number>; hDir: 'left' | 'right'; minL: number; maxR: number }> = [
      { centers: runPass('down', 'left'), hDir: 'left', minL: 0, maxR: 0 },
      { centers: runPass('down', 'right'), hDir: 'right', minL: 0, maxR: 0 },
      { centers: runPass('up', 'left'), hDir: 'left', minL: 0, maxR: 0 },
      { centers: runPass('up', 'right'), hDir: 'right', minL: 0, maxR: 0 }
    ];

    let minWidth = Infinity;
    let minLayout = layouts[0];

    for (const l of layouts) {
      let minL = Infinity;
      let maxR = -Infinity;
      for (const [id, cx] of l.centers.entries()) {
        const half = getBreadth(id) / 2;
        minL = Math.min(minL, cx - half);
        maxR = Math.max(maxR, cx + half);
      }
      l.minL = minL;
      l.maxR = maxR;
      const w = maxR - minL;
      if (w < minWidth) {
        minWidth = w;
        minLayout = l;
      }
    }

    // Align left-biased layouts to minLayout.minL, right-biased to minLayout.maxR
    for (const l of layouts) {
      const delta = l.hDir === 'left' ? minLayout.minL - l.minL : minLayout.maxR - l.maxR;
      if (delta !== 0) {
        for (const [id, cx] of l.centers.entries()) {
          l.centers.set(id, cx + delta);
        }
      }
    }

    // Average the two middle coordinates (median-average) and convert center -> top-left
    for (const layer of layers) {
      for (const id of layer) {
        const vals = layouts.map((l) => l.centers.get(id)!).sort((a, b) => a - b);
        const avgCenter = (vals[1] + vals[2]) / 2;
        result.set(id, avgCenter - getBreadth(id) / 2);
      }
    }

    return result;
  }

  public static assignDynamicPortSides(
    graph: LogicalGraph,
    nodesLayout: Record<ID, NodeLayoutResult>,
    containersLayout: Record<ID, NodeLayoutResult>
  ) {
    const getPos = (id: ID) => nodesLayout[id] || containersLayout[id];

    for (const edge of Object.values(graph.edges)) {
      const srcPos = getPos(edge.sourceId);
      const tgtPos = getPos(edge.targetId);
      if (!srcPos || !tgtPos) continue;

      const srcEntity = graph.nodes[edge.sourceId] || graph.containers[edge.sourceId];
      const tgtEntity = graph.nodes[edge.targetId] || graph.containers[edge.targetId];

      const dx = tgtPos.x + tgtPos.width / 2 - (srcPos.x + srcPos.width / 2);
      const dy = tgtPos.y + tgtPos.height / 2 - (srcPos.y + srcPos.height / 2);

      const isHorizontalDominant = Math.abs(dx) > Math.abs(dy) * 1.25;

      const srcPort = srcEntity?.ports?.find((p) => p.id === edge.sourcePortId);
      if (srcPort && (!srcPort.side || srcPort.side === 'auto')) {
        if (isHorizontalDominant) {
          srcPort.side = dx >= 0 ? 'right' : 'left';
        } else {
          srcPort.side = dy >= 0 ? 'bottom' : 'top';
        }
      }

      const tgtPort = tgtEntity?.ports?.find((p) => p.id === edge.targetPortId);
      if (tgtPort && (!tgtPort.side || tgtPort.side === 'auto')) {
        if (isHorizontalDominant) {
          tgtPort.side = dx >= 0 ? 'left' : 'right';
        } else {
          tgtPort.side = dy >= 0 ? 'top' : 'bottom';
        }
      }
    }
  }
}
