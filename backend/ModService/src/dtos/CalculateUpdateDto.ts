import { Type } from 'class-transformer';
import { IsString, IsNumber } from 'class-validator';

export class CalculateUpdateDto {

    @IsNumber()
    @Type(() => Number)
    value!: number

    @IsString()
    @Type(() => String)
    changer!: string
}