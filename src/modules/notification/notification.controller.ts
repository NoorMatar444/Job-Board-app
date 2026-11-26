import { Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { NotificationService } from './notification.service.js';
import { ListNotificationsQueryDto } from './notification.dto.js';
import { AuthGuard } from '../../common/Guards/authentication.guard.js';
import { currentUser } from '../../common/decorators/user.decorator.js';
import type { HydratedUser } from '../../model/user.model.js';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get('me')
  @UseGuards(AuthGuard)
  listMine(
    @currentUser() user: HydratedUser,
    @Query() query: ListNotificationsQueryDto,
  ) {
    return this.notificationService.listMine(user._id.toString(), query.isRead);
  }

  @Get('me/unread-count')
  @UseGuards(AuthGuard)
  unreadCount(@currentUser() user: HydratedUser) {
    return this.notificationService.unreadCount(user._id.toString());
  }

  @Patch('me/read-all')
  @UseGuards(AuthGuard)
  markAllAsRead(@currentUser() user: HydratedUser) {
    return this.notificationService.markAllAsRead(user._id.toString());
  }

  @Patch('me/:id/read')
  @UseGuards(AuthGuard)
  markAsRead(@currentUser() user: HydratedUser, @Param('id') id: string) {
    return this.notificationService.markAsRead(id, user._id.toString());
  }
}
