import { Entity, Column, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from "typeorm"
import { Character } from "./Character"
import { Item } from "./Item"

export enum ItemStatus {
    MOVING = "moving",
    EQUIPPED = "equipped",
    STORED = "stored",
}

@Entity()
export class ItemToCharacter {
    @PrimaryGeneratedColumn()
    id: number

    @Column({
        type: 'enum',
        enum: ItemStatus,
        default: ItemStatus.MOVING
    })
    status: ItemStatus

    @Column({type: 'integer', default: 0})
    quantity: number

    @ManyToOne(() => Item, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'itemId' })
    item: Item

    @Column({type: 'integer'})
    itemId: number

    @ManyToOne(() => Character, (character) => character.items, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'characterId' })
    character: Character

    @Column({type: 'integer'})
    characterId: number
}