import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Unique, JoinColumn } from 'typeorm';
import { Character, CharacterRank } from './Character';

@Entity('character_advances')
@Unique(['characterId', 'advanceNumber'])
export class CharacterAdvance {
    @PrimaryGeneratedColumn()
    id: string;

    @Column()
    characterId: string;

    @ManyToOne(() => Character, (character) => character.advances, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'characterId' })
    character: Character;

    @Column({ type: 'int' })
    advanceNumber: number;

    @Column({ type: 'text', default: '' })
    note: string;
}