import { Modifier } from "../nodes/Modifier";
import { ModifierFunction } from "../nodes/ModifierFunction";

export class ModifierBuilder{
    private modifier: Modifier;

    constructor() {
        this.modifier = new Modifier();
    }

    public setTurnState(state: Boolean) {
        this.modifier.turnOn = state
        return this
    }

    public setConditions(functions: ModifierFunction[]) {
        this.modifier.conditions = functions
        return this
    }

    public setOperations(functions: ModifierFunction[]) {
        this.modifier.operations = functions
        return this
    }

    public setId(value: string) {
        this.modifier.id = value
        return this
    }

    public setName(value: string) {
        this.modifier.name = value
        return this
    }

    public build() {
        return this.modifier
    }
}