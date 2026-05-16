import { ObjectLiteral } from "typeorm/common/ObjectLiteral";
import { IBaseCrudService } from "./IBaseCrudService";

export interface IRaceService extends IBaseCrudService
{
    getAllWithEdges(): Promise<ObjectLiteral[]>

    giveEdges(id: number, edgesId: number[]): Promise<void>

    deleteEdges(id: number, edgesId: number[]): Promise<void>
}