import { MathNode } from "mathjs";
import { ModifierFunction } from "../nodes/ModifierFunction";
import { Stat } from "../nodes/Stat";

export class ModifierFunctionBuilder{
    private modifier: ModifierFunction;

    constructor() {
        this.modifier = new ModifierFunction();
    }

    public setStat(stat: Stat) {
        this.modifier.stat = stat
        return this
    }

    public setOperand(operand: string) {
        this.modifier.operand = operand
        return this
    }

    public setFormula(formula: MathNode) {
        this.modifier.formula = formula
        return this
    }

    public build() {
        return this.modifier
    }
}