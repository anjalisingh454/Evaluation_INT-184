/**
 * Register DTO
 * Data transfer object for user registration
 */

import { IsEmail, IsString, MinLength, IsOptional, IsEnum, IsNumber, MaxLength } from 'class-validator';
import { UserRole } from '../models/User';

export class RegisterDto {
    @IsEmail()
    email!: string;

    @IsString()
    @MinLength(8)
    password!: string;

    @IsString()
    fullName!: string;

    @IsString()
    @IsOptional()
    @MinLength(3)
    @MaxLength(50)
    username?: string;

    @IsEnum(UserRole)
    @IsOptional()
    role?: UserRole; // Allow role for testing

    @IsNumber()
    @IsOptional()
    balance?: number; // Allow initial balance for testing
}
