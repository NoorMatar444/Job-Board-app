import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  Post,
  type RawBodyRequest,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import type Stripe from 'stripe';
import { AuthGuard } from '../../common/Guards/authentication.guard.js';
import { RolesGuard } from '../../common/Guards/authorization.guard.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { currentUser } from '../../common/decorators/user.decorator.js';
import { RoleEnum } from '../../common/enums/user.enum.js';
import type { HydratedUser } from '../../model/user.model.js';
import { StripeService } from '../../services/stripe.service.js';
import { JobService } from '../job/job.service.js';
import { CreateCheckoutSessionDto } from './stripe.dto.js';

@Controller('stripe')
export class StripeController {
  constructor(
    private readonly stripeService: StripeService,
    private readonly jobService: JobService,
  ) {}

  @Post('checkout-session')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RoleEnum.EMPLOYER)
  checkout(
    @Body() dto: CreateCheckoutSessionDto,
    @currentUser() user: HydratedUser,
  ) {
    return this.jobService.featureJob(
      user._id.toString(),
      dto.jobId,
      dto.customer_email ?? user.email,
    );
  }

  @Post('webhook')
  async webhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string | undefined,
  ) {
    const rawBody = req.rawBody;
    if (!rawBody) {
      throw new BadRequestException('Missing raw request body');
    }
    if (!signature) {
      throw new BadRequestException('Missing stripe-signature header');
    }

    const event = this.stripeService.createEvent({ rawBody, signature });

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const jobId = session.metadata?.jobId;
      if (jobId) {
        await this.jobService.markJobFeatured(jobId, session.id);
      }
    }

    return { received: true };
  }
}
