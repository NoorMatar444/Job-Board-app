import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from './user.model.js';
import { NotificationTypeEnum } from '../common/enums/notification.enum.js';
import { Job } from './Job.model.js';
import { Application } from './application.model.js';
import { ApplicationStatusEnum } from '../common/enums/application.enum.js';

@Schema({ timestamps: true })
export class Notification {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  recipient!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: User.name })
  actor?: Types.ObjectId;

  @Prop({ type: String, enum: NotificationTypeEnum, required: true })
  type!: NotificationTypeEnum;

  @Prop({ type: String, required: true })
  title!: string;

  @Prop({ type: String, required: true })
  message!: string;

  @Prop({ type: Types.ObjectId, ref: Job.name })
  job?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Application.name })
  application?: Types.ObjectId;

  @Prop({
    type: {
      jobTitle: { type: String },
      status: { type: String, enum: ApplicationStatusEnum },
    },
    _id: false,
  })
  metadata?: {
    jobTitle?: string;
    status?: ApplicationStatusEnum;
  };

  @Prop({ type: Boolean, default: false })
  isRead!: boolean;

  @Prop({ type: Date })
  readAt?: Date;
}

export const notificationSchema = SchemaFactory.createForClass(Notification);

export const NotificationModel = MongooseModule.forFeature([
  {
    name: Notification.name,
    schema: notificationSchema,
  },
]);

export type HydratedNotification = HydratedDocument<Notification>;
