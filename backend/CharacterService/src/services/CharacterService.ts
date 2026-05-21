import 'reflect-metadata';
import { Repository, ObjectLiteral, EntityTarget, DeepPartial, Not } from 'typeorm';

import dataSource from '../config/data-source';
import { Character } from '../models/Character';
import { ICharacterService } from './interfaces/ICharacterService';
import { CreateCharacterDto } from '../dtos/createCharacterDto';
import { CharacterDescription } from '../models/CharacterDescription';
import { HttpError } from 'routing-controllers';
import { ServicesValidator } from '../validators/ServicesValidator';
import { Race } from '../models/Race';
import { ItemStatus, ItemToCharacter } from '../models/ItemToCharacter';
import { Effect, EffectType } from '../models/Effect';
import { Edge } from '../models/Edge';
import { Skill } from '../models/Skill';
import { EffectToCharacter } from '../models/EffectToCharacter';
import { SkillToCharacter } from '../models/SkillToCharacter';
import { EdgeToCharacter } from '../models/EdgeToCharacter';
import { CharacterAdvance } from '../models/CharacterAdvance';
import { UpdateCharacterAdvanceDto } from '../dtos/updateCharacterAdvanceDto';

export class CharacterService implements ICharacterService
{
    _characterRepository: Repository<ObjectLiteral>
    _descriptionRepository: Repository<ObjectLiteral>
    _raceRepository: Repository<ObjectLiteral>
    _itemToCharRepository: Repository<ObjectLiteral>
    _effectRepository: Repository<ObjectLiteral>
    _edgeRepository: Repository<ObjectLiteral>
    _skillRepository: Repository<ObjectLiteral>
    _effectToCharRepository: Repository<ObjectLiteral>
    _skillToCharRepository: Repository<ObjectLiteral>
    _edgeToCharacterRepository: Repository<ObjectLiteral>
    _effectToCharacterRepository: Repository<ObjectLiteral>
    _advanceRepository: Repository<ObjectLiteral>;
    _validator: ServicesValidator
    constructor()
    {
        this._characterRepository = dataSource.getRepository(Character)
        this._descriptionRepository = dataSource.getRepository(CharacterDescription)
        this._raceRepository = dataSource.getRepository(Race)
        this._itemToCharRepository = dataSource.getRepository(ItemToCharacter)
        this._effectRepository = dataSource.getRepository(Effect)
        this._edgeRepository = dataSource.getRepository(Edge)
        this._skillRepository = dataSource.getRepository(Skill)
        this._effectToCharRepository = dataSource.getRepository(EffectToCharacter)
        this._skillToCharRepository = dataSource.getRepository(SkillToCharacter)
        this._edgeToCharacterRepository = dataSource.getRepository(EdgeToCharacter)
        this._effectToCharacterRepository = dataSource.getRepository(EffectToCharacter)
        this._advanceRepository = dataSource.getRepository(CharacterAdvance);
        this._validator = new ServicesValidator()
    }


    async createCharacter(createCharacter: CreateCharacterDto): Promise<ObjectLiteral> {
        const createdCharacter = this._characterRepository.create(createCharacter) as Character;
        createdCharacter.description = this._descriptionRepository.create() as CharacterDescription

        if (createdCharacter.isWildCard)
        {
            createdCharacter.hp = 3
        } else
        {
            createdCharacter.hp = 1
        }

        await this._descriptionRepository.save(createdCharacter.description);

        return await this._characterRepository.save(createdCharacter);
    }

    async getCharacter(ownerId: number, id: number): Promise<ObjectLiteral> {
        const characterDB = await this._characterRepository.findOne({
            where: { id },
            relations: {
                description: true,
                skills: true,
                effects: true,
                items: true,
                race: true,
                edges: true,
                advances: true,
            },
            loadRelationIds: {
                relations: [
                    'edges.edge', 
                    'effects.effect',
                    'skills.skill',
                    'items.item',
                    'race.edges'
                ]
            }
        }) as Character

        if (!characterDB)
        {
            throw new HttpError(404, 'Character not found!')
        }

        this._validator.isCharacterAvalible(ownerId, characterDB)

        return characterDB
    }

    async getCharacterWithSkills(ownerId: number, id: number): Promise<ObjectLiteral> {
        const characterDB = await this._characterRepository.findOne({
            where: { id },
            relations: {
                description: true,
                skills: { skill: true},
                effects: true,
                items: true,
                race: true,
                edges: true,
                advances: true,
            },
            loadRelationIds: {
                relations: [
                    'edges.edge', 
                    'effects.effect',
                    'items.item',
                    'race.edges'
                ]
            }
        }) as Character

        if (!characterDB)
        {
            throw new HttpError(404, 'Character not found!')
        }

        this._validator.isCharacterAvalible(ownerId, characterDB)

        return characterDB
    }

    async getMyCharacters(ownerId: number): Promise<ObjectLiteral[]> {
        const charactersDB = await this._characterRepository.find({ where: { playerId: ownerId } })
        return charactersDB
    }

    async getOtherCharacters(ownerId: number): Promise<ObjectLiteral[]> {
        const charactersDB = await this._characterRepository.find({
            where: {
                playerId: Not(ownerId),
                isVisible: true
            }
        })
        return charactersDB
    }

    async updateCharacter(ownerId: number, id: number, updateCharacterDto: any): Promise<ObjectLiteral> {
        const updatingCharacter = await this._characterRepository.findOne({
            where: { id },
            relations: ['description'],
          }) as Character

        if (!updatingCharacter)
        {
            throw new HttpError(404, 'Character not found!')
        }
        this._validator.isCharacterAvalible(ownerId, updatingCharacter)

        const { description, ...characterData } = updateCharacterDto;
        Object.assign(updatingCharacter, characterData);

        if (description) {
            Object.assign(updatingCharacter.description, description);
        }

        return await this._characterRepository.save(updatingCharacter);
    }

    async updateCharacterAdvances(ownerId: number, characterId: number, advancesData: UpdateCharacterAdvanceDto[]) {
        const updatingCharacter = await this._characterRepository.findOne({
            where: { id: characterId },
          }) as Character

        if (!updatingCharacter)
        {
            throw new HttpError(404, 'Character not found!')
        }
        this._validator.isCharacterAvalible(ownerId, updatingCharacter)

        await this._advanceRepository.delete({ characterId: characterId });

        if (!advancesData || advancesData.length === 0) {
            return { message: "История повышений очищена" };
        }

        const newAdvances = advancesData.map(data => {
            return this._advanceRepository.create({
                characterId: characterId,
                advanceNumber: data.advanceNumber,
                note: data.note || ''
            });
        });

        return await this._advanceRepository.save(newAdvances);
    }

    async deleteCharacter(ownerId: number, id: number): Promise<ObjectLiteral> {
        const deletingCharacter = await this._characterRepository.findOneBy({ id }) as Character
        if (!deletingCharacter)
        {
            throw new HttpError(404, 'Character not found!');
        }
        this._validator.isCharacterAvalible(ownerId, deletingCharacter)

        return await this._characterRepository.delete(id);
    }

    async setRace(ownerId: number, id: number, raceId: number): Promise<void> {

        const race = await this._raceRepository.findOneBy({ id:raceId }) as Race
        if (!race)
        {
            throw new HttpError(404, 'Race not found!');
        }

        const character = await this._characterRepository.findOneBy({ id }) as Character
        if (!character)
        {
            throw new HttpError(404, 'Character not found!');
        }
        this._validator.isCharacterAvalible(ownerId, character)

        character.race = race

        await this._characterRepository.save(character);
    }

    async setVisibleStatus(ownerId: number, id: number, status: boolean): Promise<void> {
        const character = await this._characterRepository.findOneBy({ id }) as Character
        if (!character)
        {
            throw new HttpError(404, 'Character not found!');
        }

        this._validator.isCharacterAvalible(ownerId, character)

        character.isVisible = status

        await this._characterRepository.save(character);
    }

    async giveItems(ownerId: number, charId: number, itemsId: number[]): Promise<ItemToCharacter[]> {
        const character = await this._characterRepository.findOneBy({ id:charId }) as Character
        this._validator.isCharacterAvalible(ownerId, character)

        this._validator.isItemExist(itemsId)

        const result: ItemToCharacter[] = [];

        for (const id of itemsId)
        {
            const itemByCharacter =  this._itemToCharRepository.create(
                {
                    itemId: id,
                    characterId: charId
                }
            ) as ItemToCharacter
            const savedItemToChar = await this._itemToCharRepository.save(itemByCharacter)

            result.push(savedItemToChar)
        }

        return result
    }

    async changeItemStatus(ownerId: number, itemsByCharId: number, status: ItemStatus): Promise<void> {
        const charactersItem = await this._itemToCharRepository.findOne({
            where: { id: itemsByCharId },
            relations: { character: true }
        }) as ItemToCharacter;

        if (!charactersItem) 
        {
            throw new HttpError(404, 'ItemByCharacter not found!');
        }

        this._validator.isCharacterAvalible(ownerId, charactersItem.character);

        charactersItem.status = status;
        console.log(charactersItem)
        await this._itemToCharRepository.save(charactersItem);
    }

    async changeItemQuantity(ownerId: number, itemsByCharId: number, quantity: number): Promise<void> {
        const charactersItem = await this._itemToCharRepository.findOne({
            where: { id: itemsByCharId },
            relations: { character: true }
        }) as ItemToCharacter;

        if (!charactersItem) 
        {
            throw new HttpError(404, 'ItemByCharacter not found!');
        }

        this._validator.isCharacterAvalible(ownerId, charactersItem.character);

        charactersItem.quantity = quantity;
        console.log(charactersItem)
        await this._itemToCharRepository.save(charactersItem);
    }

    async changeEffectStatus(ownerId: number, itemsByCharId: number, status: boolean): Promise<void> {
    // Вытягиваем связь эффекта с персонажем за один JOIN
        const charactersEffect = await this._effectToCharacterRepository.findOne({
            where: { id: itemsByCharId },
            relations: { character: true }
        }) as EffectToCharacter;

        if (!charactersEffect) 
        {
            throw new HttpError(404, 'EffectByCharacter not found!');
        }

        // Проверяем, принадлежит ли персонаж текущему пользователю
        this._validator.isCharacterAvalible(ownerId, charactersEffect.character);

        // Обновляем булевый статус активности эффекта
        charactersEffect.active = status;
        
        await this._effectToCharacterRepository.save(charactersEffect);
    }

    async changeEdgeStatus(ownerId: number, itemsByCharId: number, status: boolean): Promise<void> {
        // Используем уже знакомый нам репозиторий EdgeToCharacter
        const charactersEdge = await this._edgeToCharacterRepository.findOne({
            where: { id: itemsByCharId },
            relations: { character: true }
        }) as EdgeToCharacter;

        if (!charactersEdge) 
        {
            throw new HttpError(404, 'EdgeByCharacter not found!');
        }

        // Проверяем права доступа владельца
        this._validator.isCharacterAvalible(ownerId, charactersEdge.character);

        // Переключаем активность черты
        charactersEdge.active = status;
        
        await this._edgeToCharacterRepository.save(charactersEdge);
    }

    async giveEffects(ownerId: number, charId: number, effectsId: number[]): Promise<EffectToCharacter[]> {
        const character = await this._characterRepository.findOneBy({ id:charId }) as Character
        this._validator.isCharacterAvalible(ownerId, character)
        
        this._validator.isEffectExist(effectsId)

        const result: EffectToCharacter[] = [];

        for (const id of effectsId)
        {
            const effectsCharacter =  this._effectToCharRepository.create(
                {
                    effectId: id,
                    characterId: charId
                }
            ) as EffectToCharacter
            const savedEffectToChar = await this._effectToCharRepository.save(effectsCharacter)

            result.push(savedEffectToChar);
        }

        return result

    }

    async giveEdges(ownerId: number, charId: number, edgesId: number[]): Promise<EdgeToCharacter[]> {
        this._validator.isEdgeExist(edgesId);

        const character = await this._characterRepository.findOneBy({ id: charId }) as Character;
        if (!character) {
            throw new HttpError(404, 'Character not found!');
        }

        this._validator.isCharacterAvalible(ownerId, character);
        
        const result: EdgeToCharacter[] = [];

        for (const id of edgesId) {
            const edgeCharacter = this._edgeToCharacterRepository.create({
                edgeId: id,
                characterId: charId,
                active: true
            }) as EdgeToCharacter;

            const savedEdgeToChar = await this._edgeToCharacterRepository.save(edgeCharacter);

            result.push(savedEdgeToChar);
        }

        return result
    }

    async giveSkills(ownerId: number, charId: number, skillsId: number[]): Promise<SkillToCharacter[]> {
        const character = await this._characterRepository.findOneBy({ id:charId }) as Character
        this._validator.isCharacterAvalible(ownerId, character)
        
        const result: SkillToCharacter[] = [];

        for (const id of skillsId)
            {
                const skillsCharacter =  this._skillToCharRepository.create(
                    {
                        skillId: id,
                        characterId: charId
                    }
                ) as SkillToCharacter
                const savedSkillToChar = await this._skillToCharRepository.save(skillsCharacter)
                
                result.push(savedSkillToChar);
            }

        return result
    }

    async upSkill(ownerId: number, skillToCharId: number, level: number): Promise<void> {
        const skillByChar = await this._skillToCharRepository.findOne({
            where: { id:skillToCharId},
            relations: ["character"]
        }) as SkillToCharacter
        if (!skillByChar)
        {
            throw new HttpError(404, 'SkillByChar not found!');
        }
        this._validator.isCharacterAvalible(ownerId, skillByChar.character)

        skillByChar.level = level

        await this._skillToCharRepository.save(skillByChar);

    }

    async upSkillBonus(ownerId: number, skillToCharId: number, bonus: number): Promise<void> {
        const skillByChar = await this._skillToCharRepository.findOne({
            where: { id:skillToCharId},
            relations: ["character"]
        }) as SkillToCharacter
        if (!skillByChar)
        {
            throw new HttpError(404, 'SkillByChar not found!');
        }
        this._validator.isCharacterAvalible(ownerId, skillByChar.character)

        skillByChar.bonus = bonus

        await this._skillToCharRepository.save(skillByChar);

    }

    async deleteItems(ownerId: number, itemsByCharId: number[]): Promise<void> {
        if (itemsByCharId.length)
        {
            const item = await this._itemToCharRepository.findOne({ 
                where: { id:itemsByCharId[0] },
                relations: { character: true }
            }) as ItemToCharacter
            this._validator.isCharacterAvalible(ownerId, item.character)
        }

        for (const itemId of itemsByCharId)
        {
            const item = await this._itemToCharRepository.findOneBy({ id:itemId }) as ItemToCharacter
            if (!item)
            {
                throw new HttpError(404, 'ItemByChar not found!')
            }

            await this._itemToCharRepository.delete(itemId)
        }
    }

    async deleteEffects(ownerId: number, effectsByCharId: number[]): Promise<void> {
        if (effectsByCharId.length)
        {
            const effect = await this._effectToCharRepository.findOne({ 
                where: { id:effectsByCharId[0] },
                relations: { character: true }
            }) as EffectToCharacter
            this._validator.isCharacterAvalible(ownerId, effect.character)
        }

        for (const effectId of effectsByCharId)
        {
            const effect = await this._effectToCharRepository.findOneBy({ id:effectId }) as ItemToCharacter
            if (!effect)
            {
                throw new HttpError(404, 'ItemByChar not found!')
            }

            await this._effectToCharRepository.delete(effectId)
        }
    }

    async deleteEdges(ownerId: number, edgesByCharId: number[]): Promise<void> {
        // 1. Проверка прав владельца по первой записи в массиве
        if (edgesByCharId.length)
        {
            const edge = await this._edgeToCharacterRepository.findOne({ 
                where: { id: edgesByCharId[0] },
                relations: { character: true }
            }) as EdgeToCharacter
            
            if (!edge)
            {
                throw new HttpError(404, 'ItemByChar not found!')
            }
            
            this._validator.isCharacterAvalible(ownerId, edge.character)
        }

        // 2. Последовательное удаление каждой связи из базы
        for (const edgeId of edgesByCharId)
        {
            const edge = await this._edgeToCharacterRepository.findOneBy({ id: edgeId })
            if (!edge)
            {
                throw new HttpError(404, 'ItemByChar not found!')
            }

            await this._edgeToCharacterRepository.delete(edgeId)
        }
    }

    async deleteSkills(ownerId: number, skillsByCharId: number[]): Promise<void> {
        if (skillsByCharId.length)
        {
            const skill = await this._skillToCharRepository.findOne({ 
                where: { id:skillsByCharId[0] },
                relations: { character: true }
            }) as SkillToCharacter
            this._validator.isCharacterAvalible(ownerId, skill.character)
        }

        for (const skillId of skillsByCharId)
        {
            const skill = await this._skillToCharRepository.findOneBy({ id:skillId }) as ItemToCharacter
            if (!skill)
            {
                throw new HttpError(404, 'ItemByChar not found!')
            }

            await this._skillToCharRepository.delete(skillId)
        }
    }

    async getCharEffects(ownerId: number, charId: number, type: EffectType): Promise<ObjectLiteral[]> {
        const character = await this._characterRepository.findOneBy({ id:charId }) as Character
        this._validator.isCharacterAvalible(ownerId, character)
        
        // 1. ЭФФЕКТЫ ОТ ПРЕДМЕТОВ
        // Используем _itemToCharRepository
        const itemAssocs = await this._itemToCharRepository
            .createQueryBuilder('charItem')
            .innerJoinAndSelect('charItem.item', 'item')
            .innerJoinAndSelect('item.effects', 'effect')
            .leftJoinAndSelect('effect.conditions', 'conditions')
            .where('charItem.characterId = :charId', { charId })
            .andWhere('charItem.status = :status', { status: 'equipped' })
            .andWhere('effect.type = :type', { type })
            .getMany();

        const items = itemAssocs.flatMap(charItem => 
            charItem.item.effects.map(effect => ({
                uniqueId: `char-${charId}-item-${charItem.id}-eff-${effect.id}`,
                isActive: true, 
                effect
            }))
        );

        // 2. ЭФФЕКТЫ ОТ ЧЕРТ (EDGES)
        // Используем _edgeToCharacterRepository
        const edgeAssocs = await this._edgeToCharacterRepository
            .createQueryBuilder('charEdge')
            .innerJoinAndSelect('charEdge.edge', 'edge')
            .innerJoinAndSelect('edge.effects', 'effect')
            .leftJoinAndSelect('effect.conditions', 'conditions')
            .where('charEdge.characterId = :charId', { charId })
            .andWhere('effect.type = :type', { type })
            .getMany();

        const edges = edgeAssocs.flatMap(charEdge => 
            charEdge.edge.effects.map(effect => ({
                uniqueId: `char-${charId}-edge-${charEdge.id}-eff-${effect.id}`,
                isActive: charEdge.active, 
                effect
            }))
        );

        // 3. ЭФФЕКТЫ ОТ РАСОВЫХ ЧЕРТ
        // Используем _characterRepository, так как пляшем от расы конкретного персонажа
        const characterWithRace = await this._characterRepository
            .createQueryBuilder('character')
            .innerJoinAndSelect('character.race', 'race')
            .innerJoinAndSelect('race.edges', 'edge')
            .innerJoinAndSelect('edge.effects', 'effect')
            .leftJoinAndSelect('effect.conditions', 'conditions')
            .where('character.id = :charId', { charId })
            .andWhere('effect.type = :type', { type })
            .getOne();

        const raceEdges = [];
        if (characterWithRace?.race?.edges) {
            for (const edge of characterWithRace.race.edges) {
                for (const effect of edge.effects) {
                    raceEdges.push({
                        uniqueId: `char-${charId}-race-${characterWithRace.race.id}-edge-${edge.id}-eff-${effect.id}`,
                        isActive: true, 
                        effect
                    });
                }
            }
        }

        // 4. ПРЯМЫЕ ЭФФЕКТЫ НА ПЕРСОНАЖЕ
        // Используем _effectToCharacterRepository
        const directAssocs = await this._effectToCharacterRepository
            .createQueryBuilder('charEffect')
            .innerJoinAndSelect('charEffect.effect', 'effect')
            .leftJoinAndSelect('effect.conditions', 'conditions')
            .where('charEffect.characterId = :charId', { charId })
            .andWhere('effect.type = :type', { type })
            .getMany();

        const directs = directAssocs.map(charEffect => ({
            uniqueId: `char-${charId}-eff-${charEffect.id}`,
            isActive: charEffect.active, 
            effect: charEffect.effect
        }));

        // Итоговый чистый массив, за который не стыдно перед комиссией
        return [...items, ...edges, ...raceEdges, ...directs];
    }
}