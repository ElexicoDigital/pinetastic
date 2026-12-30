import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { schema } from '@/pitch/components/editModel';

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

/** Runs only for a signed-in investor. */
async function signedIn() {
  const secret = process.env['SESSION_SECRET'];
  if (!secret) return null;
  const { gateSession } = await import('./gate.server');
  const session = await gateSession(secret);
  return session.data.unlocked ? { secret, session } : null;
}

export const getPitchSlides = createServerFn({ method: 'GET' }).handler(async () => {
  if (!(await signedIn())) return null;
  const { publishedSlides } = await import('./deckStamp.server');
  const { published } = await import('./investor/deckValues.server');
  return { slides: publishedSlides(), published };
});

/** Draws the slides with an editor's own figures. Of the pitch deck only the slides that change are sent back; a preset is a whole deck. Nothing is stored. */
export const renderDeck = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ values: schema }))
  .handler(async ({ data }) => {
    if (!(await signedIn())) return null;
    const { pitchSlides } = await import('./investor/seedDeck.server.tsx');
    if (data.values.preset !== 'none') return { whole: true, slides: pitchSlides(data.values) };
    const published = pitchSlides();
    return { whole: false, slides: pitchSlides(data.values).filter(({ html }, i) => html !== null && html !== published[i]!.html) };
  });

const CODE = /^\d{1,128}$/;
const hashOf = async (value: string) => (await import('node:crypto')).createHash('sha256').update(value).digest();

/** Was the edit code entered in this browser in the last 24 hours? */
export const hasEditorAccess = createServerFn({ method: 'GET' }).handler(async () => {
  const known = await signedIn(), expected = process.env['PITCH_EDIT_CODE'];
  if (!known || !expected) return false;
  // Reading a missing session would create an empty one and start its 24 hours too early.
  const { getCookie } = await import('@tanstack/react-start/server');
  if (!getCookie('pinetastic-editor')) return false;
  const { editorSession } = await import('./gate.server');
  return (await editorSession(known.secret)).data.code === (await hashOf(expected)).toString('hex');
});

/** Returns why the code was refused, or nothing. */
export const verifyEditCode = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ code: z.string().regex(CODE) }))
  .handler(async ({ data }) => {
    const expected = process.env['PITCH_EDIT_CODE'];
    if (!expected || !CODE.test(expected)) return 'Editor access is not configured.';
    const known = await signedIn();
    if (!known) return 'Reopen the deck to sign in.';
    const { secret, session } = known;
    const now = Date.now();
    const wait = 'Too many attempts. Try again in one minute.';
    if ((session.data.editRetry ?? 0) > now) return wait;
    const { timingSafeEqual } = await import('node:crypto');
    const wanted = await hashOf(expected);
    if (!timingSafeEqual(await hashOf(data.code), wanted)) {
      const attempts = (session.data.editFailures ?? 0) + 1;
      await session.update({ editFailures: attempts % 5, editRetry: attempts >= 5 ? now + 60000 : 0 });
      return attempts >= 5 ? wait : 'Incorrect edit code. Try again.';
    }
    await session.update({ editFailures: 0, editRetry: 0 });
    const { editorSession } = await import('./gate.server');
    await (await editorSession(secret)).update({ code: wanted.toString('hex') });
    return '';
  });
