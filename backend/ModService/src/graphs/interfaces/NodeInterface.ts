import { Stat } from "../nodes/Stat";

export interface NodeInterface {
    elevate(
        statsMap: Map<String, Stat>,
        path: Map<NodeInterface, boolean>
    ): [boolean | null, [NodeInterface, boolean] | null]
    getNeighbors(): NodeInterface[]
    getCountParents(): number
    getId(): number | string
    setValue(value: boolean | number): void
}