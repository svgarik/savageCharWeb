import { Entity, Column, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from "typeorm"
import { IsNumber, ValidateNested } from "class-validator"
import { Type } from "class-transformer"
import { Skill } from "./Skill"

export class SkillToCharacter {
    
    @IsNumber()
    @Type(() => Number)
    id!: number

    @IsNumber()
    @Type(() => Number)
    level!: number

    @IsNumber()
    @Type(() => Number)
    bonus!: number

    @ValidateNested()
    @Type(() => Skill)
    skill!: Skill

    @IsNumber()
    @Type(() => Number)
    skillId!: number

    @IsNumber()
    @Type(() => Number)
    characterId!: number
}