import { Entity, Column, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from "typeorm";
import { Character } from "./Character"; // Поменяйте на ваше имя класса
import { Edge } from "./Edge";

@Entity()
export class EdgeToCharacter {
    @PrimaryGeneratedColumn()
    id: number;

    // Ваше новое поле
    @Column({ type: 'boolean', default: true })
    active: boolean;

    @ManyToOne(() => Edge, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'edgeId' })
    edge: Edge

    @Column({type: 'integer'})
    edgeId: number

    @ManyToOne(() => Character, (character) => character.edges, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'characterId' })
    character: Character

    @Column({type: 'integer'})
    characterId: number
}