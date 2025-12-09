import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';

@Controller('projects/:projectId/conversations')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get()
  findConversations(@Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.chatService.findConversations(projectId);
  }

  @Get(':conversationId')
  findConversation(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
  ) {
    return this.chatService.findConversation(projectId, conversationId);
  }

  @Post()
  createConversation(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() createConversationDto: CreateConversationDto,
  ) {
    return this.chatService.createConversation(projectId, createConversationDto);
  }

  @Delete(':conversationId')
  deleteConversation(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
  ) {
    return this.chatService.deleteConversation(projectId, conversationId);
  }

  @Get(':conversationId/messages')
  findMessages(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
  ) {
    return this.chatService.findMessages(projectId, conversationId);
  }

  @Post(':conversationId/messages')
  sendMessage(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @Body() sendMessageDto: SendMessageDto,
  ) {
    return this.chatService.sendMessage(projectId, conversationId, sendMessageDto);
  }
}
