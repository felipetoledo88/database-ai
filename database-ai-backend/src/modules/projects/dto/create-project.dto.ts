import { IsString, IsNotEmpty, IsOptional, IsIn } from 'class-validator';
import { AIProvider } from '../entities/project.entity';

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsIn(['claude', 'openai'])
  @IsOptional()
  aiProvider?: AIProvider = 'claude';
}
