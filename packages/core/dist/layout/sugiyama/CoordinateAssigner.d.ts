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
    sameGroup?: (u: ID, v: ID) => boolean;
}
export declare class CoordinateAssigner {
    /**
     * Brandes-Kopf secondary-axis coordinate assignment.
     * Returns top-left secondary-axis coordinates for every node (including dummies).
     */
    static assignBrandesKopf(opts: BrandesKopfOptions): Map<ID, number>;
    static assignDynamicPortSides(graph: LogicalGraph, nodesLayout: Record<ID, NodeLayoutResult>, containersLayout: Record<ID, NodeLayoutResult>): void;
}
//# sourceMappingURL=CoordinateAssigner.d.ts.map