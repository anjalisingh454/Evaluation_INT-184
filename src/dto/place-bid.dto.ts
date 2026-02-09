import { IsNumber, IsPositive, IsOptional } from 'class-validator';

export class PlaceBidDto {
    @IsNumber()
    @IsPositive()
    amount!: number;

    @IsOptional()
    @IsNumber()
    @IsPositive()
    maxBid?: number;
}
