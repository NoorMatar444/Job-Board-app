import { Inject, Logger, NotFoundException } from '@nestjs/common';
import { TokenService } from '../../services/token.services.js';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { SocketAuthType } from '../../common/interface/socket.interface.js';
import { HydratedNotification } from '../../model/notification.model.js';
import { TokenEnum } from '../../common/enums/token.enum.js';
import type { NotificationService } from './notification.service.js';

@WebSocketGateway({
  cors: {
    origin: [
      process.env.FRONTEND_URL ?? 'http://localhost:3001',
      'http://localhost:3001',
    ],
    credentials: true,
  },
  namespace: '/notifications',
})
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;
  constructor(
    private readonly TokenService: TokenService,
    @Inject('NotificationService')
    private readonly NotificationService: NotificationService,
  ) {}
  private readonly logger = new Logger(NotificationGateway.name);

  async handleConnection(client: SocketAuthType) {
    try {
      const rawToken = client.handshake.auth?.token;
      if (!rawToken) {
        throw new NotFoundException('token does not exist');
      }
      const authorization = rawToken.startsWith('Bearer ')
        ? rawToken
        : `Bearer ${rawToken}`;
      const { user, verifiedToken } = await this.TokenService.checkToken({
        authorization,
        tokenType: TokenEnum.ACCESS,
      });
      if (!user || !verifiedToken) {
        throw new NotFoundException('invalid token payload');
      }
      client.data = {
        user,
        verifiedToken,
      };
      const userId = user._id.toString();
      await client.join(this.getUserRoomId(userId));
      this.logger.log(`client connected ${client.id} (user:${userId})`);
    } catch {
      this.logger.warn(`client disconnect ${client.id}`);
      client.disconnect();
    }
  }

  async handleDisconnect(client: SocketAuthType) {
    this.logger.log(`client disconnected ${client.id}`);
  }

  getUserRoomId(userId: string) {
    return `userId:${userId}`;
  }

  sendToUser(userId: string, payload: HydratedNotification) {
    this.server.to(this.getUserRoomId(userId)).emit('notification', payload);
  }

  sendUnreadCount(userId: string, count: number) {
    this.server.to(this.getUserRoomId(userId)).emit('unread-count', { count });
  }

  @SubscribeMessage('mark-read')
  async markRead(
    @ConnectedSocket() client: SocketAuthType,
    @MessageBody() body: { notificationId: string },
  ) {
    const userId = client.data?.user?._id?.toString();
    if (!userId || !body?.notificationId) {
      throw new WsException('notification does not exist');
    }
    try {
      const notification = await this.NotificationService.markAsRead(
        body.notificationId,
        userId,
      );
      const count = await this.NotificationService.unreadCount(userId);
      this.server
        .to(this.getUserRoomId(userId))
        .emit('notification-read', { notificationId: body.notificationId });
      this.sendUnreadCount(userId, count);
      return notification;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new WsException(error.message);
      }
      throw new WsException('notification does not exist');
    }
  }

  @SubscribeMessage('mark-all-read')
  async markAllRead(@ConnectedSocket() client: SocketAuthType) {
    const userId = client.data?.user?._id?.toString();
    if (!userId) {
      throw new WsException('notification does not exist');
    }
    const result = await this.NotificationService.markAllAsRead(userId);
    this.sendUnreadCount(userId, 0);
    return result;
  }
}
