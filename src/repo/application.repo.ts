import { Injectable } from "@nestjs/common";
import { Application } from "../model/application.model.js";
import { DbRepo } from "./DbRepo.js";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";


@Injectable()
export class ApplicationRepo extends DbRepo<Application>{
    constructor(@InjectModel(Application.name) private readonly ApplicationModel: Model<Application>){
        super(ApplicationModel)
    }
}