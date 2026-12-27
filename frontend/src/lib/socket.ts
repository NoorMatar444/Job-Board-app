'use client';
import { Socket, io } from 'socket.io-client';
import { getAccessToken } from './auth/tokens';
import { getSocketOrigin } from './env';
export function connectNotificationSocket(): Socket | null {
  const token = getAccessToken();
  if (token === null) {
    return null;
  }
  return io(`${getSocketOrigin()}/notifications`, {
    auth: { token },
  });
  
}
