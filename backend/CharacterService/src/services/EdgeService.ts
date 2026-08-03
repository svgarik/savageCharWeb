import 'reflect-metadata';
import { Repository, ObjectLiteral, EntityTarget, DeepPartial } from 'typeorm';

import dataSource from '../config/data-source';
import BaseCrudService from './BaseCrudService';
import { Edge } from '../models/Edge';
import { EdgeEffectsEffect } from '../models/EdgeEffectsEffect'
import { IEdgeService } from './interfaces/IEdgeService';
import { ServicesValidator } from '../validators/ServicesValidator';
import { HttpError } from 'routing-controllers';
import { Effect } from '../models/Effect';

export class EdgeService extends BaseCrudService implements IEdgeService {

    _validator: ServicesValidator
    _effectRepository: Repository<ObjectLiteral>
    _effectToEdgeRepository: Repository<ObjectLiteral>
    constructor()
    {
        super(Edge)
        this._validator = new ServicesValidator()
        this._effectRepository = dataSource.getRepository(Effect)
        this._effectToEdgeRepository = dataSource.getRepository(EdgeEffectsEffect)
    }

    async getAllWithEffects() {
        const effects = await this._repository.find({
            relations: {
                edgeEffects: true,
            },
            loadRelationIds: {
                relations: [
                    'edgeEffects.effect',
                ]
            }
        });
        return effects
    }

    override async post(entity: DeepPartial<ObjectLiteral>) {
        const results = await super.post(entity);
        
        return this._repository.findOne({
            where: { id: (results as any).id },
            relations: {
                edgeEffects: true,
            },
            loadRelationIds: {
                relations: [
                    'edgeEffects.effect',
                ]
            }
        });
    };

    override async patch(id: number, entity: DeepPartial<ObjectLiteral>) {
        await super.patch(id, entity);

        return this._repository.findOne({
            where: { id } as any,
            relations: {
                edgeEffects: true,
            },
            loadRelationIds: {
                relations: [
                    'edgeEffects.effect',
                ]
            }
        });
    };

    async giveEffects(id: number, effectsId: number[]): Promise<ObjectLiteral[]> {
        await this._validator.isEffectExist(effectsId)

        const edge = await this._repository.findOneBy({ id });

        if (!edge)
        {
            throw new HttpError(404, 'Edge not found!');
        }
        
        const edgeEffects = effectsId.map(effectId =>
            this._effectToEdgeRepository.create({
                edgeId: id,
                effectId: effectId,
            })
        );

        await this._effectToEdgeRepository.save(edgeEffects);

        const allLinks = await this._effectToEdgeRepository.find({
            where: { edgeId: id },
        });

        return allLinks;
    }

    async deleteEffects(id: number, edgeEffectIds: number[]): Promise<void> {
        // await this._validator.isEffectOfEdge(id, effectsId)

        const edge = await this._repository.findOneBy({ id });

        if (!edge)
        {
            throw new HttpError(404, 'Edge not found!');
        }
        
        await this._effectToEdgeRepository
            .createQueryBuilder()
            .delete()
            .where('id IN (:...ids) AND edgeId = :edgeId', {
                ids: edgeEffectIds,
                edgeId: id,
            })
            .execute();
    }
}