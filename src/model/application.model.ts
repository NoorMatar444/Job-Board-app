import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from './user.model.js';
import { Job } from './Job.model.js';
import { ApplicationStatusEnum } from '../common/enums/application.enum.js';

@Schema({ timestamps: true })
export class Application {
  @Prop({ type: Types.ObjectId, ref: Job.name, required: true })
  job!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  candidate!: Types.ObjectId;
  @Prop({ type: String, required: true })
  resumeKey!: string;
  @Prop({ type: String })
  coverLetter?: string;
  @Prop({
    type: String,
    enum: ApplicationStatusEnum,
    default: ApplicationStatusEnum.PENDING,
  })
  status!: ApplicationStatusEnum;
}
export const applicationSchema = SchemaFactory.createForClass(Application);


export const ApplicationModel = MongooseModule.forFeature([{
    name: Application.name,
    schema: applicationSchema,
}])
export type HydratedApplication= HydratedDocument<Application>