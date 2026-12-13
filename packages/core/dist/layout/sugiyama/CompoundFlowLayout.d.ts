import { ID, LogicalGraph } from '../../models';
import { LayoutOptions, LayoutResult } from '../LayoutEngine';

export declare class CompoundFlowLayout {
    static execute(graph: LogicalGraph, measurements: Map<ID, {
        width: number;
        height: number;
    }>, options?: LayoutOptions): LayoutResult;
}
//# sourceMappingURL=CompoundFlowLayout.d.ts.map