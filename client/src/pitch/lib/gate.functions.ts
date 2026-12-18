import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

export const unlockInvestor = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ password: z.string().min(1).max(256) }))
  .handler(async ({ data }) => {
    const expected = process.env['SITE_PASSWORD'];
    const secret = process.env['SESSION_SECRET'];
    if (!expected || !secret) return { ok: false, message: 'Investor access is being configured. Please contact Pinetastic.' };
    const { gateSession } = await import('./gate.server');
    const session = await gateSession(secret);
    const now = Date.now();
    if ((session.data.attempts ?? 0) >= 5 && now - (session.data.lastAttempt ?? 0) < 60000) return { ok: false, message: 'Please wait one minute before trying again.' };
    const { createHash, timingSafeEqual } = await import('node:crypto');
    const matches = timingSafeEqual(createHash('sha256').update(data.password.trim().toUpperCase()).digest(), createHash('sha256').update(expected.trim().toUpperCase()).digest());
    if (!matches) {
      await session.update({ attempts: now - (session.data.lastAttempt ?? 0) > 60000 ? 1 : (session.data.attempts ?? 0) + 1, lastAttempt: now });
      return { ok: false, message: 'Incorrect access password. Please try again.' };
    }
    await session.update({ unlocked: true, attempts: 0 });
    return { ok: true, message: '' };
  });

export const lockInvestor = createServerFn({ method: 'POST' }).handler(async () => {
  const secret = process.env['SESSION_SECRET'];
  if (secret) {
    const { gateSession } = await import('./gate.server');
    await (await gateSession(secret)).clear();
  }
  return { ok: true };
});

export const getPitchSlides = createServerFn({ method: 'GET' }).handler(async () => {
  const secret = process.env['SESSION_SECRET'];
  if (!secret) return null;
  const { gateSession } = await import('./gate.server');
  if (!(await gateSession(secret)).data.unlocked) return null;
  const { pitchSlides } = await import('./investor/seedDeck.server.tsx');
  return pitchSlides();
});