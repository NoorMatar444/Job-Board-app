'use client';
import React from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { setAuthTokens } from '@/lib/auth/tokens';
export default function AuthCallBack() {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const access_token = params.get('access_token');
    const refresh_token = params.get('refresh_token');

    if (!access_token || !refresh_token) {
      router.replace('/Login');
      return;
    }

    setAuthTokens({ access_token, refresh_token });
    router.replace('/');
  }, [router]);

  return <p>Signing you in...</p>;
}
