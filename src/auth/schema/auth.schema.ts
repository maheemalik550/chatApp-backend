import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop()
  name: string;

  @Prop({ })
  email: string;

  @Prop({})
  lastSeen: Date;

  isOnline: boolean;

  @Prop()
  password: string;
}

export const UserSchema = SchemaFactory.createForClass(User);