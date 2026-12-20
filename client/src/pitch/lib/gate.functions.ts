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
export const verifyEditCode = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ code: z.string().regex(/^\d{4}$/) }))
  .handler(async ({ data }) => {
    const secret = process.env['SESSION_SECRET'];
    const expected = process.env['PITCH_EDIT_CODE'];
    if (!secret || !expected || !/^\d{4}$/.test(expected)) return 'Editor access is not configured.';
    const { gateSession } = await import('./gate.server');
    const session = await gateSession(secret);
    if (!session.data.unlocked) return 'Please sign in again.';
    const now = Date.now();
    const wait = 'Too many attempts. Try again in one minute.';
    if ((session.data.editRetry ?? 0) > now) return wait;
    const { timingSafeEqual } = await import('node:crypto');
    if (!timingSafeEqual(Buffer.from(data.code), Buffer.from(expected))) {
      const attempts = (session.data.editFailures ?? 0) + 1;
      await session.update({ editFailures: attempts % 5, editRetry: attempts >= 5 ? now + 60000 : 0 });
      return attempts >= 5 ? wait : 'Incorrect edit code. Try again.';
    }
    await session.update({ editFailures: 0, editRetry: 0 });
    return '';
  });
