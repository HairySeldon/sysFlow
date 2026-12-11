// packages/core/src/layout/sugiyama/FlowArranger.ts

import { ID, LogicalGraph } from '../../models';
import { ChildArranger, ContainerArrangement, LocalBox } from '../CompoundArranger';
import { LayoutOptions } from '../LayoutEngine';
import { CycleDecoupler } from './CycleDecoupler';
import { LayerAssignment } from './LayerAssignment';
import { CrossingMinimizer } from './CrossingMinimizer';
import { CoordinateAssigner } from './CoordinateAssigner';

const PRIMARY_GAP = 70;
const SECONDARY_GAP = 28;

export class FlowArranger implements ChildArranger {
  constructor(private options: LayoutOptions = {}) {}

  public arrange(
    _containerId: ID | null,
    childIds: ID[],
    graph: LogicalGraph,
    getItemDim: (id: ID) => { width: number; height: number }
  ): ContainerArrangement {
    if (childIds.length === 0) {
      return { width: 0, height: 0, boxes: [] };
    }

    const direction = this.options.direction ?? 'TB';
    const isVertical = direction === 'TB' || direction === 'BT';
    const isReverse = direction === 'BT' || direction === 'RL';
    const childSet = new Set(childIds);

    // 1. Cross-Hierarchy Edge Lifting
    const liftedEdges: Array<{ sourceId: ID; targetId: ID }> = [];
    const seenEdges = new Set<string>();

    for (const edge of Object.values(graph.edges)) {
      const effectiveSrc = this.resolveToDirectChild(edge.sourceId, childSet, graph);
      const effectiveTgt = this.resolveToDirectChild(edge.targetId, childSet, graph);

      if (effectiveSrc && effectiveTgt && effectiveSrc !== effectiveTgt) {
        const edgeKey = `${effectiveSrc}->${effectiveTgt}`;
        if (!seenEdges.has(edgeKey)) {
          seenEdges.add(edgeKey);
          liftedEdges.push({ sourceId: effectiveSrc, targetId: effectiveTgt });
        }
      }
    }

    // 2. Cycle Decoupling & Layer Assignment
    const { adjList } = CycleDecoupler.decoupleSubgraph(childIds, liftedEdges);
    const layers = LayerAssignment.assignLayers(childIds, adjList, isReverse ? 'alap' : 'asap');

    const rankMap = new Map<ID, number>();
    for (const [rank, ids] of layers.entries()) {
      for (const id of ids) rankMap.set(id, rank);
    }

    // 3. Virtual Dummy Node Insertion for Long Edges (span > 1)
    const dummyIds = new Set<ID>();
    const layeredAdj = new Map<ID, Set<ID>>();
    const layeredInAdj = new Map<ID, Set<ID>>();

    const ensureNode = (id: ID) => {
      if (!layeredAdj.has(id)) layeredAdj.set(id, new Set());
      if (!layeredInAdj.has(id)) layeredInAdj.set(id, new Set());
    };
    for (const id of childIds) ensureNode(id);

    let dummySeq = 0;
    for (const [u, targets] of adjList.entries()) {
      const rU = rankMap.get(u)!;
      for (const v of targets) {
        const rV = rankMap.get(v)!;
        if (rV - rU <= 1) {
          layeredAdj.get(u)!.add(v);
          layeredInAdj.get(v)!.add(u);
        } else {
          let prev = u;
          const edgeSeq = dummySeq++;
          for (let r = rU + 1; r < rV; r++) {
            const dummyId: ID = `__dummy_${edgeSeq}_${r}`;
            dummyIds.add(dummyId);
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

    // 4. Crossing Minimization (Barycenter + Transpose + Plateau Escape)
    const orderedLayersMap = CrossingMinimizer.minimizeCrossings(layers, layeredAdj, 6);
    const sortedRankKeys = Array.from(orderedLayersMap.keys()).sort((a, b) => a - b);
    const orderedLayerArrays = sortedRankKeys.map((r) => orderedLayersMap.get(r)!);

    // 5. Coordinate Assignment (Brandes-Kopf)
    const dummyBreadth = Math.max(0, (this.options.channelSpacing ?? SECONDARY_GAP) - SECONDARY_GAP);
    const getBreadth = (id: ID) => {
      if (dummyIds.has(id)) return dummyBreadth;
      const dim = getItemDim(id);
      return isVertical ? dim.width : dim.height;
    };

    const secondaryPos = CoordinateAssigner.assignBrandesKopf({
      layers: orderedLayerArrays,
      adjList: layeredAdj,
      inAdjList: layeredInAdj,
      dummyIds,
      getBreadth,
      secondaryGap: SECONDARY_GAP
    });

    // Normalize secondary axis to start at 0 across real nodes only
    let minSecondary = Infinity;
    for (const id of childIds) {
      const pos = secondaryPos.get(id);
      if (pos !== undefined) minSecondary = Math.min(minSecondary, pos);
    }
    const secShift = Number.isFinite(minSecondary) && minSecondary !== 0 ? -minSecondary : 0;

    // 6. Primary-Axis Layout & LocalBox Output (excluding dummy nodes)
    const placementRanks = isReverse ? [...sortedRankKeys].reverse() : sortedRankKeys;
    const boxes: LocalBox[] = [];
    let curPrimary = 0;

    for (const rank of placementRanks) {
      const entities = (orderedLayersMap.get(rank) || []).filter((id) => !dummyIds.has(id));
      if (entities.length === 0) continue;

      let maxPrimaryBreadth = 0;
      for (const id of entities) {
        const dim = getItemDim(id);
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

      curPrimary += maxPrimaryBreadth + PRIMARY_GAP;
    }

    const overallW = Math.max(...boxes.map((b) => b.localX + b.width), 0);
    const overallH = Math.max(...boxes.map((b) => b.localY + b.height), 0);

    return { width: overallW, height: overallH, boxes };
  }

  private resolveToDirectChild(
    entityId: ID,
    directChildSet: Set<ID>,
    graph: LogicalGraph
  ): ID | null {
    let curr: ID | null = entityId;
    while (curr) {
      if (directChildSet.has(curr)) return curr;
      curr = graph.nodes[curr]?.parentId ?? graph.containers[curr]?.parentId ?? null;
    }
    return null;
  }
}
