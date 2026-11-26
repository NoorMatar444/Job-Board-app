import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, userSchema } from '../../model/user.model.js';
import {
  Notification,
  notificationSchema,
} from '../../model/notification.model.js';
import { RedisModule } from '../../services/reids.module.js';
import { NotificationService } from './notification.service.js';
import { NotificationGateway } from './notification.gateway.js';
import { NotificationController } from './notification.controller.js';
import { NotificationRepo } from '../../repo/notification.repo.js';
import { UserRepo } from '../../repo/user.repo.js';
import { TokenService } from '../../services/token.services.js';
import { AuthGuard } from '../../common/Guards/authentication.guard.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: userSchema },
      { name: Notification.name, schema: notificationSchema },
    ]),
    RedisModule,
  ],
  controllers: [NotificationController],
  providers: [
    NotificationService,
    { provide: 'NotificationService', useExisting: NotificationService },
    NotificationGateway,
    NotificationRepo,
    UserRepo,
    TokenService,
    AuthGuard,
  ],
  exports: [NotificationService],
})
export class NotificationModule {}
