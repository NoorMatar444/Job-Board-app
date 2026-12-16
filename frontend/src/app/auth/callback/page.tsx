'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Center, Loader, Stack, Text } from '@mantine/core';
import { CircleAlert } from 'lucide-react';
import { setAuthTokens } from '@/lib/auth/tokens';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export default function AuthCallBack() {
  const router = useRouter();
  // null on the server, the URL fragment (#access_token=...&refresh_token=... or #error=...) in the browser.
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => null,
  );
  const params = hash === null ? null : new URLSearchParams(hash.slice(1));
  const access_token = params?.get('access_token');
  const refresh_token = params?.get('refresh_token');
  const error =
    params && !(access_token && refresh_token)
      ? (params.get('error') ?? 'Google sign in failed')
      : null;

  useEffect(() => {
    if (!access_token || !refresh_token) return;
    setAuthTokens({ access_token, refresh_token });
    router.replace('/');
  }, [access_token, refresh_token, router]);

  return (
    <Center mih="100vh" p="md">
      {error ? (
        <Stack maw={420} w="100%">
          <Alert
            color="red"
            variant="light"
            title="Could not sign in with Google"
            icon={<CircleAlert size={18} />}
          >
            {error}
          </Alert>
          <Button onClick={() => router.replace('/Login')}>Back to login</Button>
        </Stack>
      ) : (
        <Stack align="center" gap="sm">
          <Loader />
          <Text c="dimmed">Signing you in...</Text>
        </Stack>
      )}
    </Center>
  );
}
