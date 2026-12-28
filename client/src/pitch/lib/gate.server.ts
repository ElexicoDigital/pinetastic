import { useSession, setResponseHeader } from '@tanstack/react-start/server';

const cookie = { httpOnly: true, secure: import.meta.env.PROD, sameSite: 'lax', path: '/' } as const;

export async function gateSession(secret: string) {
  setResponseHeader('Cache-Control', 'private, no-store');
  return useSession<{ unlocked?: boolean; attempts?: number; lastAttempt?: number; editFailures?: number; editRetry?: number }>({
    name: 'pinetastic-investor', password: secret, maxAge: 60 * 60 * 8, cookie,
  });
}

/** Remembers for 24 hours that the edit code was entered in this browser. It holds the code's hash, so a new code ends it. */
export const editorSession = (secret: string) =>
  useSession<{ code?: string }>({ name: 'pinetastic-editor', password: secret, maxAge: 60 * 60 * 24, cookie });
