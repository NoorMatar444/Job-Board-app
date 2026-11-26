import { SetMetadata } from '@nestjs/common';
import { TokenEnum } from '../enums/token.enum.js';

export const TOKEN_TYPE_KEY = 'tokenType';
export const TokenType = (tokenType: TokenEnum) =>
  SetMetadata(TOKEN_TYPE_KEY, tokenType);