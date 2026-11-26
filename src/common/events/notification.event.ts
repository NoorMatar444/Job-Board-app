import { HydratedNotification } from "../../model/notification.model.js";

export class NotificationEvent{
    constructor(private readonly notification:HydratedNotification){}
}
