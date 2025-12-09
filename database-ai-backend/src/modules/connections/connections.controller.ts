import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseUUIDPipe,
  NotFoundException,
} from '@nestjs/common';
import { ConnectionsService } from './connections.service';
import { CreateConnectionDto } from './dto/create-connection.dto';

@Controller('projects/:projectId/connection')
export class ConnectionsController {
  constructor(private readonly connectionsService: ConnectionsService) {}

  @Get()
  async findByProject(@Param('projectId', ParseUUIDPipe) projectId: string) {
    const connection = await this.connectionsService.findByProject(projectId);
    if (!connection) {
      throw new NotFoundException('Conexao nao encontrada');
    }
    // Nao retornar senha
    return { ...connection, password: undefined };
  }

  @Post()
  async create(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() createConnectionDto: CreateConnectionDto,
  ) {
    const connection = await this.connectionsService.create(
      projectId,
      createConnectionDto,
    );
    return { ...connection, password: undefined };
  }

  @Patch()
  async update(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() updateConnectionDto: Partial<CreateConnectionDto>,
  ) {
    const connection = await this.connectionsService.update(
      projectId,
      updateConnectionDto,
    );
    return { ...connection, password: undefined };
  }

  @Post('test')
  async testConnection(@Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.connectionsService.testConnection(projectId);
  }

  @Post('schema')
  async extractSchema(@Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.connectionsService.extractSchema(projectId);
  }
}
