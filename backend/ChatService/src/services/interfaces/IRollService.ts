import { DeepPartial, ObjectLiteral } from "typeorm";
import { IBaseCrudService } from "./IBaseCrudService";
import { ChatHistory } from "../../models/ChatHistory";

export interface IRollService
{
    post(autherId: number, entity: DeepPartial<ObjectLiteral>, authToken: string): Promise<ObjectLiteral>
    getAll(): Promise<ChatHistory[]>
    getAllByCharId(charId: number, limit: number): Promise<ChatHistory[]>
}