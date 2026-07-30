import { Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn, Column, Unique } from 'typeorm';
import { Edge } from './Edge';
import { Effect } from './Effect';

@Entity({ name: 'edge_effects_effect' })
export class EdgeEffectsEffect {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Edge, (edge) => edge.effects, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'edgeId' })
  edge: Edge;

  @Column({ name: 'edgeId' })
  edgeId: number;

  @ManyToOne(() => Effect, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'effectId' })
  effect: Effect;

  @Column({ name: 'effectId' })
  effectId: number;
}