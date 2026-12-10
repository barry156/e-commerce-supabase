import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getProducts } from '@/lib/catalog';
import { fallbackReply, recommend } from '@/lib/chat/recommend';
import type { Product } from '@/lib/types';

/**
 * Shopping assistant. The OpenAI key stays on the server (OPENAI_API_KEY);
 * the old version read NEXT_PUBLIC_OPENAI_API_KEY in the browser, which
 * exposed the key to every visitor.
 */

const requestSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().trim().min(1).max(500) }))
    .min(1)
    .max(12),
});

// Simple per-instance rate limit: 20 requests per minute and IP.
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_REQUESTS;
}

const toSuggestion = ({ name, slug, price, image_url }: Product) => ({ name, slug, price, image_url });

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (rateLimited(ip)) {
    return NextResponse.json({ error: 'Zu viele Anfragen. Bitte warten Sie einen Moment.' }, { status: 429 });
  }

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 });
  }

  const { messages } = parsed.data;
  const question = messages.findLast((m) => m.role === 'user')?.content ?? '';
  const products = await getProducts();

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    const { reply, products: found } = fallbackReply(question, products);
    return NextResponse.json({ reply, products: found.map(toSuggestion), mode: 'demo' });
  }

  const catalogue = products
    .map((p) => `- ${p.name} (${p.price.toFixed(2)} €, slug: ${p.slug}): ${p.description ?? ''}`)
    .join('\n');

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
      temperature: 0.4,
      max_tokens: 300,
      messages: [
        {
          role: 'system',
          content:
            'Du bist der Einkaufsberater eines deutschen Online-Shops. Antworte kurz, freundlich und auf Deutsch. ' +
            'Empfiehl ausschließlich Produkte aus dieser Liste und erfinde keine Preise oder Eigenschaften:\n' +
            catalogue,
        },
        ...messages,
      ],
    }),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);

  if (!response?.ok) {
    console.error('OpenAI request failed', response?.status);
    const { reply, products: found } = fallbackReply(question, products);
    return NextResponse.json({ reply, products: found.map(toSuggestion), mode: 'fallback' });
  }

  const json = await response.json();
  const reply: string = json.choices?.[0]?.message?.content ?? 'Entschuldigung, ich habe gerade keine Antwort.';
  const mentioned = products.filter((p) => reply.includes(p.name)).slice(0, 3);
  return NextResponse.json({
    reply,
    products: (mentioned.length ? mentioned : recommend(question, products)).map(toSuggestion),
    mode: 'ai',
  });
}
