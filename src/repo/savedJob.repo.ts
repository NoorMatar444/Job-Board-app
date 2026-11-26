import { Injectable } from "@nestjs/common";
import { DbRepo } from "./DbRepo.js";
import { SavedJob } from "../model/savedJob.model.js";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

@Injectable()
export class SavedJobRepo extends DbRepo<SavedJob>{
    constructor(@InjectModel(SavedJob.name) private readonly SavedJobModel: Model<SavedJob>){
        super(SavedJobModel)
    }
}