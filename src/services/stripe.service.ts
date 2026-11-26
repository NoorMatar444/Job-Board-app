import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';
import { Injectable, NotFoundException } from '@nestjs/common';

/** Featured listing fee in cents (USD). */
export const DEFAULT_JOB_LISTING_AMOUNT_CENTS = 2000;
/** How long a paid feature window lasts. */
export const FEATURED_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class StripeService {
  private stripe: Stripe | null = null;
  private readonly webhookSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.webhookSecret = this.configService.getOrThrow<string>(
      'STRIPE_WEBHOOK_SECRET',
    );
  }

  private getClient(): Stripe {
    if (this.stripe) {
      return this.stripe;
    }

    const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!secretKey) {
      throw new NotFoundException('STRIPE_SECRET_KEY is not configured');
    }

    this.stripe = new Stripe(secretKey);
    return this.stripe;
  }

  async createCheckOutSession({
    customer_email,
    metadata,
    line_items,
  }: {
    line_items: Stripe.Checkout.SessionCreateParams.LineItem[];
    customer_email: string;
    metadata?: Stripe.MetadataParam;
  }) {
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') ?? 'http://localhost:3001';

    return this.getClient().checkout.sessions.create({
      mode: 'payment',
      success_url: `${frontendUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendUrl}/checkout/cancel`,
      customer_email,
      metadata,
      line_items,
    });
  }

  createEvent({
    rawBody,
    signature,
  }: {
    rawBody: Buffer;
    signature: string;
  }): Stripe.Event {
    return this.getClient().webhooks.constructEvent(
      rawBody,
      signature,
      this.webhookSecret,
    );
  }
}
