import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, enum: ['admin', 'teacher', 'student'], default: 'student' })
  role: 'admin' | 'teacher' | 'student';

  @Prop({ trim: true })
  name?: string;

  @Prop({ trim: true })
  address?: string;

  @Prop()
  avatarUrl?: string;

  @Prop({ unique: true, sparse: true })
  googleId?: string;

  @Prop({ unique: true, sparse: true, lowercase: true, trim: true })
  email?: string;

  @Prop({ select: false })
  passwordHash?: string;

  @Prop({ trim: true })
  pseudonymId?: string;

  @Prop({ uppercase: true, trim: true })
  classCode?: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  teacherId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Classroom' })
  classroomId?: Types.ObjectId;

  @Prop({ default: false })
  isRestricted: boolean;

  @Prop({ enum: ['active', 'inactive'], default: 'active' })
  status: 'active' | 'inactive';

  @Prop({ type: Date, default: Date.now })
  joinedAt?: Date;

  @Prop({ type: String, default: null })
  restrictionReason?: string | null;

  @Prop({ type: Date, default: null })
  restrictedAt?: Date | null;

  @Prop({ default: null })
  deletedAt?: Date | null;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index(
  { classCode: 1, pseudonymId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      role: 'student',
      classCode: { $type: 'string' },
      pseudonymId: { $type: 'string' },
      deletedAt: null,
    },
  },
);
