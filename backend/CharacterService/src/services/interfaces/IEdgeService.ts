import { ObjectLiteral } from "typeorm";
import { IBaseCrudService } from "./IBaseCrudService";

export interface IEdgeService extends IBaseCrudService
{
    getAllWithEffects(): Promise<ObjectLiteral[]>

    giveEffects(id: number, effectsId: number[]): Promise<ObjectLiteral[]>

    deleteEffects(id: number, effectsd: number[]): Promise<void>
}