import { Stat } from "../nodes/Stat";

export class StatBuilder{
    private stat: Stat;

    constructor() {
        this.stat = new Stat();
    }

    public setName(name: string) {
        this.stat.name = name
        return this
    }

    public setValues(value: number) {
        this.stat.baseValue = value
        this.stat.value = value
        return this
    }

    public build() {
        return this.stat
    }
}