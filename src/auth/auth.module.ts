import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schema/auth.schema';
import { Message, MessageSchema } from './schema/message.schema';
import { Conversation,ConversationSchema } from './schema/conversations.schema';
import { ChatGateway } from './chat.gateway';
import { ConversationController } from './converstaion-controller';
import { MessagesController } from './message-controller';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    MongooseModule.forFeature([
    { name: User.name, schema: UserSchema },
    { name: Message.name, schema: MessageSchema },
    { name: Conversation.name, schema: ConversationSchema },


  ]),
  JwtModule.register({
    secret: 'my-secret-key',
    signOptions: {
      expiresIn: '7d',
    },
  }),
  ],
  controllers: [AuthController,ConversationController,MessagesController],
  providers: [AuthService,ChatGateway,JwtStrategy],
  exports:[AuthService]
})
export class AuthModule { }