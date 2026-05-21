import { ConditionDto } from "./Condition";

export enum EffectType {
    Attact = "attack",
    Defence = "defence",
    Universal = "universal"
}

export class CharacterEffectWrapperDto {
    uniqueId!: string;
    isActive!: boolean;
    effect!: CalculatedEffectDto;
}

export class CalculatedEffectDto {
    id!: number;
    name!: string;
    description!: string;
    type!: EffectType;
    isTemp!: boolean;
    ActionTime!: number;
    conditions!: ConditionDto[];
}