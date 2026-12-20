import { useSession, setResponseHeader } from '@tanstack/react-start/server';

export async function gateSession(secret: string) {
  setResponseHeader('Cache-Control', 'private, no-store');
  return useSession<{ unlocked?: boolean; attempts?: number; lastAttempt?: number; editFailures?: number; editRetry?: number }>({
    name: 'pinetastic-investor', password: secret, maxAge: 60 * 60 * 8,
    cookie: { httpOnly: true, secure: import.meta.env.PROD, sameSite: 'lax', path: '/' },
  });
}
