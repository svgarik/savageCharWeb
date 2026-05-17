import { ObjectLiteral } from "typeorm";
import { CreateCharacterDto } from "../../dtos/createCharacterDto";
import { UpdateCharacterDto } from "../../dtos/updateCharacterDto";
import { ItemStatus } from "../../models/ItemToCharacter";
import { EffectType } from "../../models/Effect";
import { SkillToCharacter } from "../../models/SkillToCharacter";
import { UpdateCharacterAdvanceDto } from "../../dtos/updateCharacterAdvanceDto";

export interface ICharacterService
{
    createCharacter(createCharacter: CreateCharacterDto): Promise<ObjectLiteral>

    getCharacter(ownerId: number, id: number): Promise<ObjectLiteral>
    
    getMyCharacters(ownerId: number): Promise<ObjectLiteral[]>
    getOtherCharacters(ownerId: number): Promise<ObjectLiteral[]>

    updateCharacter(ownerId: number, id: number, updateCharacterDto: UpdateCharacterDto): Promise<ObjectLiteral>
    updateCharacterAdvances(userId: number, characterId: number, advancesData: UpdateCharacterAdvanceDto[]): Promise<ObjectLiteral>
    deleteCharacter(ownerId: number, id: number): Promise<ObjectLiteral>

    setRace(ownerId: number, id: number, raceId: number): Promise<void>
    setVisibleStatus(ownerId: number, id: number, status: boolean): Promise<void>

    changeItemStatus(ownerId: number, charId: number, itemId: number, status: ItemStatus): Promise<void>
    changeItemQuantity(ownerId: number, charId: number, itemId: number, quantity: number): Promise<void>
    

    giveItems(ownerId: number, charId: number, itemsId: number[]): Promise<void>
    giveEffects(ownerId: number, charId: number, effectsId: number[]): Promise<void>
    giveEdges(ownerId: number, charId: number, edgesId: number[]): Promise<void>
    giveSkills(ownerId: number, charId: number, skillsId: number[]): Promise<SkillToCharacter[]>

    upSkill(ownerId: number, skillToCharId: number, level: number): Promise<void>
    upSkillBonus(ownerId: number, skillToCharId: number, bonus: number): Promise<void>

    deleteItems(ownerId: number, itemsByCharId: number[]): Promise<void>
    deleteEffects(ownerId: number, effectsByCharId: number[]): Promise<void>
    deleteEdges(ownerId: number, charId: number, edgesId: number[]): Promise<void>
    deleteSkills(ownerId: number, skillsByCharId: number[]): Promise<void>

    getCharEffects(ownerId: number, charId: number, type: EffectType): Promise<ObjectLiteral[]>
}