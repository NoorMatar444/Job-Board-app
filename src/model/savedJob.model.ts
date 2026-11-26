import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { User } from "./user.model.js";
import { Job } from "./Job.model.js";

@Schema({ timestamps: true })
export class SavedJob {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  candidate!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Job.name, required: true })
  job!: Types.ObjectId;
}

export const savedJobSchema = SchemaFactory.createForClass(SavedJob);


export const SavedJobModel = MongooseModule.forFeature([
  {
    schema: savedJobSchema,
    name: SavedJob.name,
  },
]);

export type HydratedSavedJob = HydratedDocument<SavedJob>;
