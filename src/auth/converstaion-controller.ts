import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';

import {
    ApiBearerAuth,
    ApiOperation,
    ApiTags,
} from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { LoginDto, SignupDto } from './dto/create-auth.dto';
import { CreateConversationDto } from './dto/conersation.dto';
import { JwtAuthGuard } from './jwt-auth.guard';


@ApiTags('Conversation')
@Controller('conversation')
export class ConversationController {
    constructor(
        private readonly authService: AuthService,
    ) { }


    @UseGuards(JwtAuthGuard)   // 
    @Post("conversations")
    createConversation(
        @Body() dto: CreateConversationDto,
        @Req() req,
    ) {
        console.log(req.user, 'dbvnbvnbvnfbvnb')
        return this.authService.createConversation(
            dto,
            req.user.id,
        );
    }


    @Get('conversations')
    @UseGuards(JwtAuthGuard)   
    @ApiBearerAuth()
    getMyConversations(@Req() req) {
        return this.authService.getMyConversations(
            req.user.id,
        );
    }

    @Get('conversations/:id')
    @UseGuards(JwtAuthGuard)   
    getConversation(
        @Param('id') id: string,
        @Req() req,
    ) {
        return this.authService.getConversation(
            id,
            req.user.id,
        );
    }

    @Delete('conversations/:id')
    @UseGuards(JwtAuthGuard)   
    deleteConversation(
        @Param('id') id: string,
        @Req() req,
    ) {
        return this.authService.deleteConversation(
            id,
            req.user.id,
        );
    }


}