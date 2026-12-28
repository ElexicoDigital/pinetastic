import { createFileRoute } from '@tanstack/react-router';

// Gives the saved PDFs of the deck to signed-in investors, in parts that stay below the hosting limit of one answer.
export const Route = createFileRoute('/pitch-deck')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
        const secret = process.env['SESSION_SECRET'];
        const { gateSession } = await import('@/pitch/lib/gate.server');
        if (!secret || !(await gateSession(secret)).data.unlocked) return new Response(null, { status: 401, headers });
        const { searchParams } = new URL(request.url);
        // Read by scripts/render-pitch.mjs.
        if (searchParams.has('stamps')) return Response.json((await import('@/pitch/lib/deckStamp.server')).deckStamps(), { headers });
        const { default: pdf } = searchParams.get('deck') === 'details' ? await import('virtual:pitch-details') : await import('virtual:pitch-deck');
        const chunk = 3_000_000, part = searchParams.get('part') ?? '0', start = Number(part) * chunk;
        if (!/^\d+$/.test(part) || !pdf || start >= pdf.byteLength) return new Response(null, { status: 416, headers });
        return new Response(new Uint8Array(pdf.subarray(start, start + chunk)), {
          headers: { ...headers, 'Content-Type': 'application/octet-stream', 'X-Deck-Size': String(pdf.byteLength) },
        });
      },
    },
  },
});
