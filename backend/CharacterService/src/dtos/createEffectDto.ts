import { Type } from "class-transformer"
import { IsArray, IsBoolean, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from "class-validator"
import { EffectType } from "../models/Effect"
import { CreateConditionDto } from "./createConditionDto"

export class CreateEffectDto
{
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    id?: number;

    @IsString()
    @Type(() => String)
    name: string

    @IsOptional()
    @IsString()
    @Type(() => String)
    description: string = ""
    
    @IsBoolean()
    @Type(() => Boolean)
    isTemp: boolean
    
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    ActionTime: number = 1

    @IsEnum(EffectType)
    @Type(() => String)
    type: EffectType

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateConditionDto)
    conditions?: CreateConditionDto[];
}
