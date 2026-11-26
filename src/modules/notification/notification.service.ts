import { Inject, Injectable, NotFoundException, forwardRef } from '@nestjs/common';
import { Types } from 'mongoose';
import { NotificationRepo } from '../../repo/notification.repo.js';
import { NotificationGateway } from './notification.gateway.js';
import { HydratedNotification } from '../../model/notification.model.js';
import { NotificationTypeEnum } from '../../common/enums/notification.enum.js';
import { ApplicationStatusEnum } from '../../common/enums/application.enum.js';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvent } from '../../common/events/notification.event.js';

@Injectable()
export class NotificationService {
  constructor(
    private readonly NotificationRepo: NotificationRepo,
    @Inject(forwardRef(() => NotificationGateway))
    private readonly NotificationGateway: NotificationGateway,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private async pushLive(userId: string, notification: HydratedNotification) {
    this.NotificationGateway.sendToUser(userId, notification);
    const count = await this.unreadCount(userId);
    this.NotificationGateway.sendUnreadCount(userId, count);
  }

  async notifyApplicationReceived(
    employerId: string,
    candidateId: string,
    candidateName: string,
    jobId: string,
    applicationId: string,
    jobTitle: string,
  ) {
    const notification = await this.NotificationRepo.create({
      data: {
        recipient: new Types.ObjectId(employerId),
        actor: new Types.ObjectId(candidateId),
        type: NotificationTypeEnum.APPLICATION_RECEIVED,
        title: 'New application',
        message: `${candidateName} applied to ${jobTitle}`,
        job: new Types.ObjectId(jobId),
        application: new Types.ObjectId(applicationId),
        metadata: { jobTitle },
      },
    });
    await this.pushLive(employerId, notification);
    this.eventEmitter.emit(
      'application.created',
      new NotificationEvent(notification),
    );
    return notification;
  }

  async notifyApplicationStatusChanged(
    candidateId: string,
    employerId: string,
    jobId: string,
    applicationId: string,
    jobTitle: string,
    status: ApplicationStatusEnum,
  ) {
    const notification = await this.NotificationRepo.create({
      data: {
        recipient: new Types.ObjectId(candidateId),
        actor: new Types.ObjectId(employerId),
        type: NotificationTypeEnum.APPLICATION_STATUS_CHANGED,
        title: 'Application update',
        message: `Your application for ${jobTitle} is now ${status}`,
        job: new Types.ObjectId(jobId),
        application: new Types.ObjectId(applicationId),
        metadata: { jobTitle, status },
      },
    });
    await this.pushLive(candidateId, notification);
    this.eventEmitter.emit(
      'application.statusChanged',
      new NotificationEvent(notification),
    );
    return notification;
  }

  async notifyJobClosed(
    recipientIds: string[],
    employerId: string,
    jobId: string,
    jobTitle: string,
  ) {
    const notifications = [];
    for (const recipientId of recipientIds) {
      const notification = await this.NotificationRepo.create({
        data: {
          recipient: new Types.ObjectId(recipientId),
          actor: new Types.ObjectId(employerId),
          type: NotificationTypeEnum.JOB_CLOSED,
          title: 'Job closed',
          message: `${jobTitle} is no longer accepting applications`,
          job: new Types.ObjectId(jobId),
          metadata: { jobTitle },
        },
      });
      await this.pushLive(recipientId, notification);
      this.eventEmitter.emit(
        'job.closed',
        new NotificationEvent(notification),
      );
      notifications.push(notification);
    }
    return notifications;
  }

  async listMine(userId: string, isRead?: boolean) {
    return this.NotificationRepo.findAll({
      filter: {
        recipient: new Types.ObjectId(userId),
        ...(isRead !== undefined && { isRead }),
      },
      options: {
        sort: { createdAt: -1 },
      },
    });
  }

  async unreadCount(userId: string) {
    return this.NotificationRepo.count({
      filter: {
        recipient: new Types.ObjectId(userId),
        isRead: false,
      },
    });
  }

  async markAsRead(notificationId: string, userId: string) {
    if (!Types.ObjectId.isValid(notificationId)) {
      throw new NotFoundException('notification does not exist');
    }
    const notification = await this.NotificationRepo.findOneAndUpdate({
      filter: {
        _id: new Types.ObjectId(notificationId),
        recipient: new Types.ObjectId(userId),
      },
      update: { isRead: true, readAt: new Date() },
      options: { new: true },
    });
    if (!notification) {
      throw new NotFoundException('notification does not exist');
    }
    const count = await this.unreadCount(userId);
    this.NotificationGateway.sendUnreadCount(userId, count);
    return notification;
  }

  async markAllAsRead(userId: string) {
    const result = await this.NotificationRepo.updateMany({
      filter: {
        recipient: new Types.ObjectId(userId),
        isRead: false,
      },
      update: { isRead: true, readAt: new Date() },
    });
    this.NotificationGateway.sendUnreadCount(userId, 0);
    return { modifiedCount: result.modifiedCount };
  }
}
