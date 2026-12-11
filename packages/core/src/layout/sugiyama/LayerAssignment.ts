// packages/core/src/layout/sugiyama/LayerAssignment.ts

import { ID } from '../../models';

export class LayerAssignment {
  public static assignLayers(
    allEntities: ID[],
    adjList: Map<ID, Set<ID>>,
    align: 'asap' | 'alap' = 'asap'
  ): Map<number, ID[]> {
    const rankMap = new Map<ID, number>();

    if (align === 'alap') {
      const outDegree = new Map<ID, number>();
      const inAdj = new Map<ID, ID[]>();
      for (const id of allEntities) {
        outDegree.set(id, 0);
        inAdj.set(id, []);
      }
      for (const [u, targets] of adjList.entries()) {
        outDegree.set(u, targets.size);
        for (const v of targets) {
          inAdj.get(v)?.push(u);
        }
      }

      const distFromSink = new Map<ID, number>();
      const queue: ID[] = allEntities.filter((id) => (outDegree.get(id) || 0) === 0);
      for (const id of queue) distFromSink.set(id, 0);

      while (queue.length > 0) {
        const v = queue.shift()!;
        const d = distFromSink.get(v) || 0;
        for (const u of inAdj.get(v) || []) {
          distFromSink.set(u, Math.max(distFromSink.get(u) || 0, d + 1));
          const nextOut = (outDegree.get(u) || 1) - 1;
          outDegree.set(u, nextOut);
          if (nextOut === 0) queue.push(u);
        }
      }

      let maxDist = 0;
      for (const d of distFromSink.values()) maxDist = Math.max(maxDist, d);

      for (const id of allEntities) {
        const d = distFromSink.get(id) ?? maxDist;
        rankMap.set(id, maxDist - d);
      }
    } else {
      const inDegree = new Map<ID, number>();
      for (const id of allEntities) inDegree.set(id, 0);

      for (const targets of adjList.values()) {
        for (const target of targets) {
          inDegree.set(target, (inDegree.get(target) || 0) + 1);
        }
      }

      const queue: ID[] = [];
      for (const id of allEntities) {
        if ((inDegree.get(id) || 0) === 0) {
          rankMap.set(id, 0);
          queue.push(id);
        }
      }

      while (queue.length > 0) {
        const current = queue.shift()!;
        const currentLayer = rankMap.get(current) || 0;

        for (const target of adjList.get(current) || []) {
          rankMap.set(target, Math.max(rankMap.get(target) ?? 0, currentLayer + 1));
          const nextIn = (inDegree.get(target) || 1) - 1;
          inDegree.set(target, nextIn);
          if (nextIn === 0) queue.push(target);
        }
      }

      for (const id of allEntities) {
        if (!rankMap.has(id)) rankMap.set(id, 0);
      }
    }

    const layeredNodes = new Map<number, ID[]>();
    for (const [nodeId, layerIndex] of rankMap.entries()) {
      if (!layeredNodes.has(layerIndex)) layeredNodes.set(layerIndex, []);
      layeredNodes.get(layerIndex)!.push(nodeId);
    }

    return layeredNodes;
  }
}
