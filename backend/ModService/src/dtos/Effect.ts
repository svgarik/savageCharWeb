import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToMany } from "typeorm"
import { ConditionDto } from "./Condition"

export enum EffectType {
    Attact = "attack",
    Defence = "defence",
    Universal = "universal"
}

@Entity()
export class EffectDto {

    @PrimaryGeneratedColumn()
    id!: number

    @Column({type: 'varchar'})
    name!: string

    @Column({type: 'text', default: ""})
    description!: string

    @Column({
        type: 'enum',
        enum: EffectType,
        default: EffectType.Universal
    })
    type!: EffectType

    @Column({type: 'boolean'})
    isTemp!: boolean

    @Column({
        default: 0,
        type: 'integer'
    })
    ActionTime!: number

    conditions!: ConditionDto[]
}