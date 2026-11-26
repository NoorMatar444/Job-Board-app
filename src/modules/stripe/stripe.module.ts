import { Module, forwardRef } from '@nestjs/common';
import { StripeController } from './stripe.controller.js';
import { StripeService } from '../../services/stripe.service.js';
import { JobModule } from '../job/job.module.js';
import { AuthGuard } from '../../common/Guards/authentication.guard.js';
import { RolesGuard } from '../../common/Guards/authorization.guard.js';
import { TokenService } from '../../services/token.services.js';
import { RedisModule } from '../../services/reids.module.js';

@Module({
  imports: [forwardRef(() => JobModule), RedisModule],
  controllers: [StripeController],
  providers: [StripeService, AuthGuard, RolesGuard, TokenService],
  exports: [StripeService],
})
export class StripeModule {}
