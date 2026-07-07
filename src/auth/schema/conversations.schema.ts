import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ConversationDocument = Conversation & Document;

@Schema({ timestamps: true })
export class Conversation {
  @Prop({
    type: [{ type: Types.ObjectId, ref: 'User' }],
    required: true,
  })
  participants: Types.ObjectId[];

  @Prop({ default: false })
  isGroup: boolean;

  @Prop({
    type: Types.ObjectId,
    ref: 'Message',
    default: null,
  })
  lastMessage: Types.ObjectId;

  @Prop({ default: '' })
  groupName?: string;

  @Prop({ default: '' })
  groupAvatar?: string;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({
    type: [{ type: Types.ObjectId, ref: 'User' }],
    default: [],
  })
  deletedFor: Types.ObjectId[];
}

export const ConversationSchema =
  SchemaFactory.createForClass(Conversation);