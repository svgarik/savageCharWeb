import { isAccessorNode, isConstantNode, isSymbolNode, re } from "mathjs";
import { ModifierFunction } from "./ModifierFunction";
import { Stat } from "./Stat";
import { NodeInterface } from "../interfaces/NodeInterface";

export class Modifier implements NodeInterface {
    id: string = ""
    name: String = ''
    conditions: ModifierFunction[] = []
    operations: ModifierFunction[] = []
    turnOn: Boolean = false // включён ли пользователем
    active: Boolean = false // активен ли по выполнению условий, true всегда, если нет условий
    stats: Set<Stat> = new Set()
    parents: Set<Stat> = new Set()

    /**
     * name
     * Метод проходит по всем формулам и вычисляет статы в нём, создавая рёбра
     */
    public fillStat(statsMap: Map<String, Stat>) {

        this.conditions.forEach((modFun) => {
            modFun.stat.modifiers.add(this)
            this.parents.add(modFun.stat)
            
            modFun.formula?.traverse(n => {
                if (isAccessorNode(n) && isSymbolNode(n.object) && n.object.name === 'scope') {
                    const indexNode = n.index.dimensions[0];
                    if (isConstantNode(indexNode)) {
                        const statName = String(indexNode.value);
                        statsMap.get(statName)?.modifiers.add(this);
                        this.parents.add(modFun.stat)
                    }
                } 
                else if (isSymbolNode(n)) {
                    statsMap.get(n.name)?.modifiers.add(this);
                    this.parents.add(modFun.stat)
                }
            });
        })

        
        this.operations.forEach((modFun) => {
            this.stats.add(modFun.stat)
            modFun.stat.parents.add(this)
            
            modFun.formula?.traverse(n => {
                if (isAccessorNode(n) && isSymbolNode(n.object) && n.object.name === 'scope') {
                    const indexNode = n.index.dimensions[0];
                    if (isConstantNode(indexNode)) {
                        const statName = String(indexNode.value);
                        statsMap.get(statName)?.modifiers.add(this);
                        this.parents.add(modFun.stat)
                    }
                } 
                else if (isSymbolNode(n)) {
                    statsMap.get(n.name)?.modifiers.add(this);
                    this.parents.add(modFun.stat)
                }
            });
        })

    }

    private elevateConditions(statsMap: Map<String, Stat>): Boolean {
        let result = true
        for (const cond of this.conditions) {
            switch (cond.operand) {
                case ">":
                    result = result && cond.stat.value > cond.evaluateFormula(cond.formula, statsMap);
                    break;
                case "<":
                    result = result && cond.stat.value < cond.evaluateFormula(cond.formula, statsMap);
                    break;
                case "=":
                    result = result && cond.stat.value === cond.evaluateFormula(cond.formula, statsMap);
                    break;
                case ">=":
                    result = result && cond.stat.value >= cond.evaluateFormula(cond.formula, statsMap);
                    break;
                case "<=":
                    result = result && cond.stat.value <= cond.evaluateFormula(cond.formula, statsMap);
                    break;
            }
            if (!result) {
                break
            }
        }

        return result

    }

    private cycleProtector(path: Map<NodeInterface, boolean>): Boolean {
        if (!path.has(this)) {
            return false;
        }
        
        return path.get(this) !== this.active;
    }

    getId(): string {
        return this.id
    }

    setValue(value: boolean | number): void {
        this.turnOn = value as boolean
    }

    getCountParents(): number {
        return this.parents.size
    }

    getNeighbors(): NodeInterface[] {
        return Array.from(this.stats) as NodeInterface[]
    }

    elevate(statsMap: Map<String, Stat>, path: Map<NodeInterface, boolean>): [boolean | null, [NodeInterface, boolean] | null] {
        let startStatus = this.active
        this.active = this.turnOn ? this.elevateConditions(statsMap) : this.turnOn
        
        if (startStatus != this.active) {
            this.stats.forEach((stat) => {
                stat.isDirty = true
            })
        }

        if (startStatus || this.active) {
            if (this.cycleProtector(path)) {
                return [null, null]
            }
            return [true, [this, this.active as boolean]]

        }

        return [true, [this, this.active as boolean]]
    }
}