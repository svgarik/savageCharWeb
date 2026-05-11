import { Type } from "class-transformer"
import { IsEnum, IsNumber, IsOptional, IsString } from "class-validator"
import { ConditionType, TargetType } from "../models/Condition"

export class CreateConditionDto
{
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    id?: number;

    @IsEnum(ConditionType)
    @Type(() => String)
    type: ConditionType

    @IsEnum(TargetType)
    @Type(() => String)
    targetType: TargetType

    @IsString()
    @Type(() => String)
    parameter: string

    @IsString()
    @Type(() => String)
    operand: string

    @IsString()
    @Type(() => String)
    value: string

    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    effect: number
}
