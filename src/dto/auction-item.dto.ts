import { IsString, IsNumber, IsOptional, IsArray, IsEnum, IsDateString, Length, Min } from 'class-validator';
import { AuctionStatus } from '../models/AuctionItem';

export class CreateAuctionItemDto {
    @IsString()
    @Length(5, 255)
    title!: string;

    @IsString()
    category!: string;

    @IsString()
    description!: string;

    @IsOptional()
    @IsString()
    conditionReport?: string;

    @IsOptional()
    @IsString()
    shippingInfo?: string;

    @IsArray()
    @IsString({ each: true })
    images!: string[];

    @IsOptional()
    @IsNumber()
    @Min(0)
    estimateLow?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    estimateHigh?: number;

    @IsNumber()
    @Min(0)
    startingPrice!: string; // Using string for decimal precision in JSON

    @IsString()
    @Length(3, 3)
    currency: string = 'USD';

    @IsString()
    lotNumber!: string;

    @IsDateString()
    endTime!: string;

    @IsOptional()
    @IsDateString()
    startTime?: string;

    @IsString()
    auctionHouseId!: string;
}

export class UpdateAuctionItemDto {
    @IsOptional()
    @IsString()
    @Length(5, 255)
    title?: string;

    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    conditionReport?: string;

    @IsOptional()
    @IsString()
    shippingInfo?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    images?: string[];

    @IsOptional()
    @IsNumber()
    @Min(0)
    estimateLow?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    estimateHigh?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    startingPrice?: string;

    @IsOptional()
    @IsString()
    @Length(3, 3)
    currency?: string;

    @IsOptional()
    @IsString()
    lotNumber?: string;

    @IsOptional()
    @IsDateString()
    endTime?: string;

    @IsOptional()
    @IsDateString()
    startTime?: string;

    @IsOptional()
    @IsEnum(AuctionStatus)
    status?: AuctionStatus;
}

export class AuctionQueryDto {
    @IsOptional()
    @IsString()
    page?: string;

    @IsOptional()
    @IsString()
    limit?: string;

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsString()
    status?: AuctionStatus;

    @IsOptional()
    @IsString()
    sortBy?: 'relavant' | 'ending' | 'price-low' | 'price-high';

    @IsOptional()
    @IsString()
    minPrice?: string;

    @IsOptional()
    @IsString()
    maxPrice?: string;
}
