import { IsString, IsOptional, IsIn } from 'class-validator';
import { AIProvider } from '../entities/project.entity';

export class UpdateProjectDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsIn(['claude', 'openai'])
  @IsOptional()
  aiProvider?: AIProvider;
}
