import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToOne, OneToMany, ManyToMany, JoinTable } from "typeorm"
import { CharacterDescription } from "../models/CharacterDescription"
import { IsBoolean, IsNumber, IsOptional, IsString, ValidateNested } from "class-validator"
import { Type } from "class-transformer"
import { CharacterRank } from "../models/Character"
import { UpdateCharacterDescrioptionDto } from "./updateCharacterDescrioptionDto"

export class UpdateCharacterDto {

    @IsString()
    @Type(() => String)
    @IsOptional()
    name?: string

    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    weight?: number

    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    size?: number

    // Характеристики:
    
    // Ловкость
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    agility?: number

    // Смекалка
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    smarts?: number
    
    // Характер
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    spirit?: number

    // Сила
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    strenght?: number

    // Выносливость
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    vigor?: number

    // Саб статы:

    // Шаг
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    pace?: number

    // Кость бега
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    run?: number

    // Защита
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    parry?: number

    // Стойкость
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    toughness?: number

    // Броня
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    armor?: number

    // Хиты (обычно 3 или 1)
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    hp?: number

    // Раны
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    wounds?: number

    // Усталость
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    fatigue?: number

    // Усталость
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    maxFatigue?: number

    // Состояния:

    @IsBoolean()
    @Type(() => Boolean)
    @IsOptional()
    isShaken?: boolean

    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    isDead?: boolean

    // Прочее

    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    maxWeight?: number

    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    wildDice?: number

    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    advance?: number

    @IsString()
    @Type(() => String)
    @IsOptional()
    rank?: CharacterRank

    // Пользовательские настройки

    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    isVisible?: boolean

    // Арт пока не предусмотрен

    // Связи:
    
    @ValidateNested() // Валидация вложенного объекта
    @Type(() => UpdateCharacterDescrioptionDto)
    @IsOptional()
    description?: UpdateCharacterDescrioptionDto

    @Type(() => Number)
    @IsOptional()
    race?: number
}