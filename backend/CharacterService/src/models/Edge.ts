import { Entity, PrimaryGeneratedColumn, Column, OneToMany, JoinTable } from "typeorm"
import { Effect } from "./Effect";
import { EdgeEffectsEffect } from "./EdgeEffectsEffect";
import { Item } from "./Item";

export enum EdgeType {
    Edge = 'edge',
    Hindrances = 'hindrances',
    RaceEdge = 'raceEdge',
    RaceHindrances = 'raceHindrances',
}

@Entity()
export class Edge
{

    @PrimaryGeneratedColumn()
    id: number

    @Column({type: 'varchar'})
    name: string

    @Column({type: 'text', default: ""})
    description: string

    @Column({
        type: 'enum',
        enum: EdgeType,
    })
    type: EdgeType

    @OneToMany(() => EdgeEffectsEffect, (edgeEffect) => edgeEffect.edge)
    edgeEffects: EdgeEffectsEffect[];

    get effects(): Effect[] {
        return this.edgeEffects?.map(ee => ee.effect) || [];
    }
}