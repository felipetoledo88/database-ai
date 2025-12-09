import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsIn,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { DatabaseType, PermissionLevel } from '../entities/connection.entity';

export class CreateConnectionDto {
  @IsString()
  @IsIn(['postgresql', 'mysql', 'sqlite'])
  type: DatabaseType;

  @IsString()
  @IsOptional()
  host?: string;

  @IsNumber()
  @Min(1)
  @Max(65535)
  @IsOptional()
  port?: number;

  @IsString()
  @IsOptional()
  username?: string;

  @IsString()
  @IsOptional()
  password?: string;

  @IsString()
  @IsNotEmpty()
  database: string;

  @IsString()
  @IsIn(['readonly', 'full'])
  @IsOptional()
  permissionLevel?: PermissionLevel = 'readonly';
}
