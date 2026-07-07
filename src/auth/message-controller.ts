import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';

import {
    ApiOperation,
    ApiTags,
} from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { LoginDto, SignupDto } from './dto/create-auth.dto';
import { CreateConversationDto } from './dto/conersation.dto';
import { JwtAuthGuard } from './jwt-auth.guard';


@ApiTags('Message')
@Controller('message')
export class MessagesController {
    constructor(
        private readonly authService: AuthService,
    ) { }

    /* =========================
         1. SEND MESSAGE
      ==========================*/
    @Post()
    @UseGuards(JwtAuthGuard)   
    sendMessage(@Body() body: any, @Req() req) {
        return this.authService.sendMessage(body, req.user.id);
    }

    /* =========================
       2. GET PAGINATED MESSAGES
    ==========================*/
    @Get(':conversationId')
    @UseGuards(JwtAuthGuard)   
    getMessages(
        @Param('conversationId') conversationId: string,
        @Query('page') page: number,
        @Query('limit') limit: number,
    ) {
        return this.authService.getMessages(
            conversationId,
            Number(page) || 1,
            Number(limit) || 30,
        );
    }

    /* =========================
       3. CURSOR MESSAGES
    ==========================*/
    @Get('cursor/:conversationId')
    @UseGuards(JwtAuthGuard)   
    getCursorMessages(
        @Param('conversationId') conversationId: string,
        @Query('cursor') cursor: string,
        @Query('limit') limit: number,
    ) {
        return this.authService.getMessagesCursor(
            conversationId,
            cursor,
            Number(limit) || 30,
        );
    }

    /* =========================
       4. SOFT DELETE
    ==========================*/
    @Delete(':messageId')
    @UseGuards(JwtAuthGuard)   
    deleteMessage(@Param('messageId') messageId: string, @Req() req) {
        return this.authService.deleteMessage(
            messageId,
            req.user.id,
        );
    }

    /* =========================
       5. DELETE FOR EVERYONE
    ==========================*/
    @Patch(':messageId/delete-for-everyone')
    @UseGuards(JwtAuthGuard)   
    deleteForEveryone(@Param('messageId') messageId: string, @Req() req) {
        return this.authService.deleteForEveryone(
            messageId,
            req.user.id,
        );
    }

    /* =========================
       6. EDIT MESSAGE
    ==========================*/
    @Patch(':messageId')
    @UseGuards(JwtAuthGuard)   
    editMessage(
        @Param('messageId') messageId: string,
        @Body('text') text: string,
        @Req() req,
    ) {
        return this.authService.editMessage(
            messageId,
            text,
            req.user.id,
        );
    }


}