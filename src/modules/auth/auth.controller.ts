import {
  Body,
  Controller,
  Get,
  HttpException,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import {
  ConfirmEmailDto,
  ForgetPasswordDto,
  LoginDto,
  ResendConfirmEmailOtpDto,
  SendForgetPasswordOtpDto,
  SignupDto,
} from './auth.dto.js';
import { AuthService } from './auth.service.js';
import { AuthGuard } from '../../common/Guards/authentication.guard.js';
import type { IAuthRequest } from '../../common/interface/auth.interface.js';
import { GoogleOAuthGuard } from './guard/google-OAuth.guard.js';
import type { GoogleProfileUser } from './stratgy/google.stratgy.js';
import { currentUser } from '../../common/decorators/user.decorator.js';
import { TokenType } from '../../common/decorators/token-type.decorator.js';
import { TokenEnum } from '../../common/enums/token.enum.js';
import type { HydratedUser } from '../../model/user.model.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('signup')
  signup(@Body() body: SignupDto) {
    return this.authService.signup(body);
  }

  @Post('login')
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  @Post('refresh')
  @UseGuards(AuthGuard)
  @TokenType(TokenEnum.REFRESH)
  refresh(@currentUser() user: HydratedUser) {
    return this.authService.refresh(user);
  }


  @Post('confirmEmail')
  confirmEmail(@Body() body: ConfirmEmailDto) {
    return this.authService.confirmEmail(body);
  }

  @Post('resend-confirmEmail')
  resendConfirmEmailOtp(@Body() body: ResendConfirmEmailOtpDto) {
    return this.authService.resendConfirmEmailOtp(body);
  }

  @Post('send-forget-password-otp')
  sendForgetPasswordOtp(@Body() body: SendForgetPasswordOtpDto) {
    return this.authService.sendForgetPasswordOtp(body);
  }

  @Post('forget-password')
  forgetPassword(@Body() body: ForgetPasswordDto) {
    return this.authService.forgetPassword(body);
  }

  @Post('logout')
  @UseGuards(AuthGuard)
  logout(@Req() req: IAuthRequest) {
    return this.authService.logout(req.verifiedToken);
  }

  @Get('google')
  @UseGuards(GoogleOAuthGuard)
  googleAuth() {}

  @Get('google/callback')
  @UseGuards(GoogleOAuthGuard)
  async googleCallback(
    @Req() req: { user: GoogleProfileUser | null },
    @Res() res: Response,
  ) {
    const base =
      this.configService.get<string>('FRONTEND_URL') ??
      'http://localhost:3001';
    const redirect = (params: Record<string, string>) =>
      res.redirect(
        `${base}/auth/callback#${new URLSearchParams(params).toString()}`,
      );

    if (!req.user) {
      return redirect({ error: 'Google sign in was cancelled or failed' });
    }
    try {
      const tokens = await this.authService.googleAuth(req.user);
      return redirect({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
      });
    } catch (error) {
      return redirect({
        error:
          error instanceof HttpException
            ? error.message
            : 'Google sign in failed',
      });
    }
  }
}
