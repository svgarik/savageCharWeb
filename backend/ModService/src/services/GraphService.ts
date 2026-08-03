import 'reflect-metadata';
import { CharacterService } from './CharacterService';
import { Character } from '../dtos/Character';
import { CharacterEffectWrapperDto, EffectType } from '../dtos/CalculatedEffectDto';
import { Graphs } from '../graphs/graphs';
import { GraphStore } from '../GraphStore';

export class GraphService
{

    _characterService: CharacterService
    _graphStore: GraphStore

    
    constructor(graphStore: GraphStore)
    {
        this._graphStore = graphStore
        this._characterService = new CharacterService()
    }

    private async prepareGraphData(authToken: string, charId: number): Promise<[Map<string, number>, CharacterEffectWrapperDto[]]> {
        // Готовим статы
        const character = await this._characterService.getCharacter(authToken, charId) as Character

        const stats = new Map<string, number>();

        stats.set("attribute.agility.value", character.agility);
        stats.set("attribute.smarts.value", character.smarts);
        stats.set("attribute.spirit.value", character.spirit);
        stats.set("attribute.strength.value", character.strenght);
        stats.set("attribute.vigor.value", character.vigor);

        stats.set("attribute.agility.bonus", character.agilityBonus);
        stats.set("attribute.smarts.bonus", character.smartsBonus);
        stats.set("attribute.spirit.bonus", character.spiritBonus);
        stats.set("attribute.strength.bonus", character.strenghtBonus);
        stats.set("attribute.vigor.bonus", character.vigorBonus);

        stats.set("attribute.pace", character.pace);
        stats.set("attribute.run", character.run);
        stats.set("attribute.parry", character.parry);
        stats.set("attribute.toughness", character.toughness);
        stats.set("attribute.armor", character.armor);
        stats.set("attribute.hp", character.hp);
        stats.set("attribute.maxFatigue", character.maxFatigue);
        stats.set("attribute.size", character.size);

        character.skills.forEach((skill) => {
            stats.set(`skill.${skill.skill.name}.value`, skill.level);
            stats.set(`skill.${skill.skill.name}.bonus`, skill.bonus);
        });

        const modifiers = await this._characterService.getCharEffects(authToken, charId, EffectType.Universal) as CharacterEffectWrapperDto[]

        return [stats, modifiers]
    }

    private getActiveEffectNames(stat: any): string[] {       
        const parentsArray = Array.from(stat.parents)
        
        return parentsArray
            .filter((mod: any) => mod && mod.active === true)
            .map((mod: any) => mod.name || mod.effect?.name || 'Без названия');
    };

    async createGraph(authToken: string, charId: number) {
        const [stats, modifiers] = await this.prepareGraphData(authToken, charId)

        const graph = new Graphs()
        const result = graph.initlGraph(stats, modifiers)

        this._graphStore.save(charId, graph)

        return Array.from(graph.statsMap, ([key, stat]) => {
            const finalValue = result ? stat.value : stat.baseValue
            
            // Собираем массив строк с названиями эффектов для этого стата
            const activeEffects = result ? this.getActiveEffectNames(stat) : []

            return {
                key,
                value: finalValue,
                effects: activeEffects
            }
        })
    }

    async calculateGraph(authToken: string, charId: number, changer: string, updateValue: number | boolean) {
        let graph = this._graphStore.get(charId)

        if (graph === null) {
            await this.createGraph(authToken, charId)
            graph = this._graphStore.get(charId)
        }

        if (!graph) {
            throw new Error(`Graph for character ${charId} not found and not created`);
        }

        const targetNode = graph.nodes.find((node) => node.getId() === changer);

        if (!targetNode) {
            throw new Error(`Node with id ${changer} not found!`);
        }

        targetNode.setValue(updateValue)


        const result = graph.recalculateStats(targetNode)

        return Array.from(graph.statsMap, ([key, stat]) => {
            const finalValue = result ? stat.value : stat.baseValue
            
            // Собираем массив строк с названиями эффектов для этого стата
            const activeEffects = result ? this.getActiveEffectNames(stat) : []

            return {
                key,
                value: finalValue,
                effects: activeEffects
            }
        })
    }
}