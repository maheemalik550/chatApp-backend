import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

export type MessageDocument = Message & Document;

@Schema({ timestamps: true })
export class Message {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
    index: true,
  })
  conversationId: mongoose.Types.ObjectId;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  senderId: mongoose.Types.ObjectId;

  @Prop({
    type: String,
    trim: true,
  })
  text: string;


  
  @Prop({
    type: String,
    trim: true,
  })
  type: string;

  @Prop({
    type: String,
    default: null,
  })
  mediaUrl: string;

  @Prop({
    type: String,
    enum: ['sent', 'delivered', 'read'],
    default: 'sent',
    index: true,
  })
  status: string;

  @Prop([
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ])
  deliveredTo: mongoose.Types.ObjectId[];

  @Prop([
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ])
  readBy: mongoose.Types.ObjectId[];


  @Prop({
    default: false,
  })
  isDeleted: boolean;

  @Prop({
    default: false,
  })
  isDeletedForEveryone: boolean;

  @Prop({
    default: false,
  })
  isEdited: boolean;

  @Prop({
    default: null,
  })
  editedAt: Date;


}

export const MessageSchema = SchemaFactory.createForClass(Message);

// Indexes
MessageSchema.index({ conversationId: 1, createdAt: -1 });
MessageSchema.index({ senderId: 1 });
MessageSchema.index({ status: 1 });