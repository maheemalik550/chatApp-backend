import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schema/auth.schema';
import { Model, Types } from 'mongoose';
import { Conversation, ConversationDocument } from './schema/conversations.schema';
import { Message, MessageDocument } from './schema/message.schema';
import { CreateConversationDto } from './dto/conersation.dto';

@Injectable()
export class AuthService {
  private users = [];

  constructor(
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
    @InjectModel(Message.name)
    private messageModel: Model<MessageDocument>,
    @InjectModel(Conversation.name)
    private conversationModel: Model<ConversationDocument>,
    private jwtService: JwtService

  ) { }


  // SIGNUP
  async signup(data: any) {
    const userExists = await this.userModel.findOne({
      email: data.email,
    });

    if (userExists) {
      throw new BadRequestException('User already exists');
    }

    console.log('data passowrd',data.password)

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const newUser = await this.userModel.create({
      name: data.email.split('@')[0],
      email: data.email,
      password: hashedPassword,
    });

    const token = this.jwtService.sign({
      id: newUser._id,
      email: newUser.email,
    });

    return {
      message: 'Signup successful',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    };
  }

  // LOGIN
  async login(data: any) {
    const user = await this.userModel.findOne({
      email: data.email,
    });

    console.log('usedr',user)

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(
      data.password,
      user.password,
    );

    console.log('isMatch',isMatch)

    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({
      id: user._id,
      email: user.email,
    });

    return {
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    };
  }


  // SEARCH USERS (by name or email)
  async searchUsers(query: string) {
    if (!query) {
      throw new BadRequestException('Search query is required');
    }

    const users = await this.userModel.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
      ],
    });

    return {
      message: 'Users fetched successfully',
      data: users.map((user) => ({
        id: user._id,
        name: user.name,
        email: user.email,
      })),
    };
  }

  //conversation apis 
  async createConversation(dto: CreateConversationDto, userId: string) {

    const participants = [...new Set([
      userId,
      ...dto.participants,
    ])];

    const existingConversation =
      await this.conversationModel.findOne({
        isGroup: false,
        participants: {
          $all: participants,
          $size: participants.length,
        },
      });

    if (existingConversation) {
      return existingConversation;
    }

    const conversation =
      await this.conversationModel.create({
        participants,
      });

    return conversation;
  }

  async getMyConversations(userId: string) {

    return this.conversationModel
      .find({
        participants: userId,
        deletedFor: {
          $ne: userId,
        },
      })
      .populate(
        'participants',
        'name email isOnline',
      )
      .populate({
        path: 'lastMessage',
        populate: {
          path: 'senderId',
          select: 'name',
        },
      })
      .sort({
        updatedAt: -1,
      });
  }


  //get single conversation 
  async getConversation(
    conversationId: string,
    userId: string,
  ) {

    return this.conversationModel
      .findOne({
        _id: conversationId,
        participants: userId,
        deletedFor: {
          $ne: userId,
        },
      })
      .populate(
        'participants',
        'name email isOnline',
      )
      .populate({
        path: 'lastMessage',
        populate: {
          path: 'senderId',
          select: 'name',
        },
      });
  }

  //delete conversation
  async deleteConversation(
    conversationId: string,
    userId: string,
  ) {

    await this.conversationModel.findByIdAndUpdate(
      conversationId,
      {
        $addToSet: {
          deletedFor: userId,
        },
      },
    );

    return {
      message: 'Conversation deleted.',
    };
  }



  // messages api 
  /* =========================
   1. SEND MESSAGE
==========================*/
  async sendMessage(dto: any, userId: string) {
    const message = await this.messageModel.create({
      conversationId: dto.conversationId,
      senderId: userId,
      text: dto.text || '',
      mediaUrl: dto.mediaUrl || null,
      type: dto.type || 'text',
    });

    return message;
  }

  /* =========================
     2. GET MESSAGES (PAGINATION)
  ==========================*/
  async getMessages(conversationId: string, page = 1, limit = 30) {
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      this.messageModel
        .find({ conversationId })
        .populate('senderId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      this.messageModel.countDocuments({ conversationId }),
    ]);

    return {
      messages,
      total,
      page,
    };
  }

  /* =========================
     3. CURSOR PAGINATION (OLDER MESSAGES)
  ==========================*/
  async getMessagesCursor(conversationId: string, cursor?: string, limit = 30) {
    const query: any = { conversationId };

    if (cursor) {
      query._id = { $lt: new Types.ObjectId(cursor) };
    }

    const messages = await this.messageModel
      .find(query)
      .populate('senderId', 'name email')
      .sort({ _id: -1 })
      .limit(limit);

    return {
      messages,
      nextCursor:
        messages.length > 0 ? messages[messages.length - 1]._id : null,
    };
  }

  /* =========================
     4. SOFT DELETE MESSAGE
  ==========================*/
  async deleteMessage(messageId: string, userId: string) {
    const message = await this.messageModel.findById(messageId);

    if (!message) throw new NotFoundException('Message not found');

    if (message.senderId.toString() !== userId) {
      throw new ForbiddenException('Not allowed');
    }

    message.set({ isDeleted: true });

    await message.save();

    return { success: true };
  }

  /* =========================
     5. DELETE FOR EVERYONE
  ==========================*/
  async deleteForEveryone(messageId: string, userId: string) {
    const message = await this.messageModel.findById(messageId);

    if (!message) throw new NotFoundException();

    if (message.senderId.toString() !== userId) {
      throw new ForbiddenException();
    }

    message.set({
      text: '',
      mediaUrl: null,
      isDeletedForEveryone: true,
    });

    await message.save();

    return { success: true };
  }

  /* =========================
     6. EDIT MESSAGE
  ==========================*/
  async editMessage(messageId: string, text: string, userId: string) {
    const message = await this.messageModel.findById(messageId);

    if (!message) throw new NotFoundException();

    if (message.senderId.toString() !== userId) {
      throw new ForbiddenException();
    }

    message.set({
      text,
      isEdited: true,
      editedAt: new Date(),
    });

    await message.save();

    return message;
  }


}