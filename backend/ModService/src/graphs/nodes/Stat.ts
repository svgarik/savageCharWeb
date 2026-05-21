import { NodeInterface } from "../interfaces/NodeInterface"
import { Modifier } from "./Modifier"
import { ModifierFunction } from "./ModifierFunction"

export class Stat implements NodeInterface {
    name: string = ''
    value: number = 0
    baseValue: number = 0
    modifiers: Set<Modifier> = new Set()
    parents: Set<Modifier> = new Set()
    isDirty: Boolean = false

    getId(): string {
        return this.name
    }

    setValue(value: boolean | number): void {
        this.baseValue = value as number
        this.isDirty = (this.baseValue !== this.value)
    }

    getCountParents(): number {
        return this.parents.size
    }

    getNeighbors(): NodeInterface[] {
        return Array.from(this.modifiers) as NodeInterface[]
    }

    private getActiveFunctions() {
        return Array.from(this.parents)
            .filter(mod => mod.active) 
            .flatMap(mod => mod.operations)
            .filter(cond => cond.stat === this)
            .reduce((acc, cond) => { 
                const key = cond.operand;
                const group = acc.get(key) || [];
                group.push(cond);
                acc.set(key, group);
                return acc;
            }, new Map<String, ModifierFunction[]>());
    }

    elevate(statsMap: Map<String, Stat>, path: Map<NodeInterface, boolean>): [boolean | null, [NodeInterface, boolean] | null] {

        if (!this.isDirty) {
            return [false, null]
        }

        const startValue = this.value

        // Обнуляем влияние модификаторов перед повторной проверкой
        this.value = this.baseValue 

        // Идём по всем родителям, выбираем тех, что isActive
        const effects = this.getActiveFunctions()

        let min: number = Infinity;
        effects.get('=')?.forEach((effect) => {
            const value: number = effect.evaluateFormula(effect.formula, statsMap)
            // Злобно, но ибо нефиг
            if (value < min) {
                min = value
                this.value = value
            }
        })

        effects.get('+')?.forEach((effect) => {
            this.value += effect.evaluateFormula(effect.formula, statsMap)
        })

        effects.get('-')?.forEach((effect) => {
            this.value -= effect.evaluateFormula(effect.formula, statsMap)
        })

        this.isDirty = false

        return [this.value != startValue, null]
    }
}