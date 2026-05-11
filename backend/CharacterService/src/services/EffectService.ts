import 'reflect-metadata';
import { Repository, ObjectLiteral, EntityTarget, DeepPartial } from 'typeorm';

import dataSource from '../config/data-source';
import { Effect } from '../models/Effect';
import BaseCrudService from './BaseCrudService';
import { Condition } from '../models/Condition';
import { IEffectService } from './interfaces/IEffectService';
import { HttpError } from 'routing-controllers';

export class EffectService extends BaseCrudService implements IEffectService {

    constructor()
    {
        super(Effect)
    }

    async getConditions(effectId: number)
    {
        const effect = await this._repository.findOne({where: { id:effectId }, relations: ["conditions"]})
        if (!effect)
        {
            throw new HttpError(404, `${this._repository.metadata.name} not found!`);
        }
        return effect.conditions
    }

    override async getAll() {
        return this._repository.find({
            relations: {
                conditions: true
            }
        });
    }

    override async patch(id: number, entity: DeepPartial<ObjectLiteral>) {
        console.log(entity, "Входящий эффект для обновления")
        const entityForUpdate = await this._repository.findOne({ 
            where: { id } as any,
            relations: ['conditions'] 
        });

        if (!entityForUpdate) {
            throw new HttpError(404, `${this._repository.metadata.name} not found!`);
        }

        if (entity.conditions && Array.isArray(entity.conditions)) {
            const currentIds = entityForUpdate.conditions.map(c => c.id);
            const incomingIds = entity.conditions
                .map((c: any) => c.id)
                .filter(id => id !== undefined && id !== null);
            const idsToRemove = currentIds.filter(oldId => !incomingIds.includes(oldId));

            if (idsToRemove.length > 0) {

                await this._repository.manager.delete('Condition', idsToRemove);
            }
        }

        Object.assign(entityForUpdate, entity);
        const results = await this._repository.save(entityForUpdate);

        return results;
    };
}