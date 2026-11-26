import { Injectable } from "@nestjs/common";
import { DbRepo } from "./DbRepo.js";
import { InjectModel } from "@nestjs/mongoose";
import { Notification } from "../model/notification.model.js";
import { Model, QueryFilter, UpdateQuery } from "mongoose";

@Injectable()
export class NotificationRepo extends DbRepo<Notification>{
    constructor(@InjectModel(Notification.name) private readonly notificationModel: Model<Notification>){
        super(notificationModel)
    }

    async count({ filter }: { filter?: QueryFilter<Notification> }) {
        return this.notificationModel.countDocuments(filter);
    }

    async updateMany({
        filter,
        update,
    }: {
        filter?: QueryFilter<Notification>;
        update?: UpdateQuery<Notification>;
    }) {
        return this.notificationModel.updateMany(filter ?? {}, update ?? {});
    }
}