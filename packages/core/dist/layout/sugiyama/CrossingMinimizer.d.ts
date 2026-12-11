import { ID, LogicalGraph } from '../../models';

export declare class CrossingMinimizer {
    static minimizeCrossings(layeredNodes: Map<number, ID[]>, adjList: Map<ID, Set<ID>>, iterations?: number, graph?: LogicalGraph): Map<number, ID[]>;
    private static canSwap;
    private static transposeLayer;
    private static pairCrossings;
    private static countLocalCrossings;
    static countTotalCrossings(layers: Map<number, ID[]>, sortedLayers: number[], adjList: Map<ID, Set<ID>>): number;
    private static countBilayerCrossings;
    private static sortLayerNodes;
    private static getAncestorPath;
    private static getBarycenter;
}
//# sourceMappingURL=CrossingMinimizer.d.ts.map