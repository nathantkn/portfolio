/**
 * Vercel Function behind the Extras page's "recommend me something" form.
 * Emails each recommendation through Resend's HTTP API.
 *
 * Env vars (Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY  Resend API key.
 *   RECOMMEND_TO    Inbox to deliver to. Without a verified domain in Resend
 *                   this must be the address the Resend account signed up with.
 *
 * Only POST is exported, so Vercel answers every other method with a 405.
 */

const MAX_TEXT = 300;
const MAX_NAME = 80;

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.RECOMMEND_TO;
  if (!apiKey || !to) {
    console.error('recommend: RESEND_API_KEY or RECOMMEND_TO is not set');
    return new Response('not configured', { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return new Response('bad json', { status: 400 });
  }

  const field = (key: string, max: number) => String(body[key] ?? '').trim().slice(0, max);
  const text = field('text', MAX_TEXT);
  const name = field('name', MAX_NAME);

  if (!text) return new Response('missing text', { status: 400 });

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Portfolio <onboarding@resend.dev>',
      to,
      subject: `new recommendation${name ? ` from ${name}` : ''}`,
      text: `${text}\n\n— ${name || 'anonymous'}`,
    }),
  });

  if (!res.ok) {
    console.error('recommend: Resend responded', res.status, await res.text());
    return new Response('send failed', { status: 502 });
  }

  return new Response(null, { status: 204 });
}
