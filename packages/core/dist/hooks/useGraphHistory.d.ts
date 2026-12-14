import { LogicalGraph, ID, NodeEntity, ContainerEntity, EdgeEntity, GraphAction } from '../models';

export interface GraphClipboardState {
    nodes: NodeEntity[];
    containers: ContainerEntity[];
    edges: EdgeEntity[];
    isCut: boolean;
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
    actionType?: 'EDGE_CREATE' | 'EDGE_REWIRE' | 'EDGE_SPLIT_INSERT_NODE' | 'NODE_EXTRACT' | 'NODE_ADD_CONNECTED';
}
export interface GraphHistoryOptions {
    createNodeEntity?: (context: CreateNodeContext) => Partial<NodeEntity>;
    canConnect?: (sourceId: ID, targetId: ID, sourcePortId?: ID, targetPortId?: ID, context?: CanConnectContext) => boolean;
    canDelete?: (entityIds: ID[]) => ID[] | boolean;
    onMutate?: (diff: GraphMutationDiff) => void;
}
export declare function useGraphHistory(initialGraph: LogicalGraph, options?: GraphHistoryOptions): {
    graph: LogicalGraph;
    setGraphDirect: (next: LogicalGraph) => void;
    applyAction: (action: GraphAction) => void;
    undo: () => void;
    redo: () => void;
    copyEntity: (idOrIds: ID | ID[]) => void;
    cutEntity: (idOrIds: ID | ID[]) => void;
    pasteEntity: () => ID[];
    deleteSelection: (selectedIds: ID[]) => void;
    canUndo: boolean;
    canRedo: boolean;
};
//# sourceMappingURL=useGraphHistory.d.ts.map