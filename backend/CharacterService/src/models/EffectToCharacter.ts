import { Entity, Column, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn, DeleteDateColumn, JoinColumn } from "typeorm"
import { Character } from "./Character"
import { Effect } from "./Effect"

@Entity()
export class EffectToCharacter {
    @PrimaryGeneratedColumn()
    id: number

    @Column({type: 'boolean', default: true})
    active: Boolean

    @ManyToOne(() => Effect, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'effectId' })
    effect: Effect

    @Column({type: 'integer'})
    effectId: number

    @ManyToOne(() => Character, (character) => character.effects, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'characterId' })
    character: Character

    @Column({type: 'integer'})
    characterId: number
}