'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import classes from '../../employer/employer.module.css';

function CheckoutSuccess() {
  const params = useSearchParams();
  const sessionId = params.get('session_id');

  return (
    <div className={classes.page}>
      <div className={classes.inner}>
        <div className={classes.card}>
          <p>
            Payment received. The featured badge appears after Stripe confirms
            the payment.
          </p>
          {sessionId && <p className={classes.meta}>Session: {sessionId}</p>}
          <Link className={classes.primary} href="/employer/jobs">
            Back to my jobs
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutSuccess />
    </Suspense>
  );
}
