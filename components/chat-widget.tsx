'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Loader2, MessageCircle, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatPrice } from '@/lib/pricing';
import { cn } from '@/lib/utils';

interface Suggestion {
  name: string;
  slug: string;
  price: number;
  image_url: string | null;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  products?: Suggestion[];
}

const GREETING: Message = {
  role: 'assistant',
  content: 'Hallo! Ich helfe Ihnen, das passende Produkt zu finden. Wonach suchen Sie?',
};

const EXAMPLES = ['Kopfhörer', 'Geschenk unter 100 €', 'Etwas für den Sport'];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ block: 'end' });
  }, [messages, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || pending) return;
    const history = [...messages, { role: 'user' as const, content }];
    setMessages(history);
    setInput('');
    setPending(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Only role and text go to the server, and only the last messages
        body: JSON.stringify({ messages: history.slice(-10).map(({ role, content }) => ({ role, content: content.slice(0, 500) })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages((m) => [...m, { role: 'assistant', content: data.reply, products: data.products }]);
    } catch (error) {
      setMessages((m) => [
        ...m,
        { role: 'assistant', content: error instanceof Error && error.message ? error.message : 'Entschuldigung, gerade gibt es ein technisches Problem.' },
      ]);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button
        size="lg"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="chat-panel"
        className="fixed bottom-5 right-5 z-50 h-14 rounded-full px-5 shadow-lg"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="ml-2 hidden sm:inline">{open ? 'Schließen' : 'Beratung'}</span>
      </Button>

      {open && (
        <section
          id="chat-panel"
          role="dialog"
          aria-label="Einkaufsberater"
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          className="fixed bottom-24 right-5 z-50 flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl"
        >
          <header className="border-b bg-primary px-4 py-3 text-primary-foreground">
            <p className="font-semibold">Einkaufsberater</p>
            <p className="text-xs opacity-85">Empfiehlt nur Produkte aus unserem Sortiment</p>
          </header>

          <ol ref={listRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <li key={i} className={cn('flex flex-col gap-2', m.role === 'user' ? 'items-end' : 'items-start')}>
                <span className="sr-only">{m.role === 'user' ? 'Sie:' : 'Berater:'}</span>
                <p className={cn('max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2 text-sm', m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                  {m.content}
                </p>
                {m.products?.map((p) => (
                  <Link key={p.slug} href={`/produkte/${p.slug}`} className="flex w-[85%] items-center gap-3 rounded-xl border p-2 text-sm hover:bg-muted">
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                      {p.image_url && <Image src={p.image_url} alt="" fill sizes="48px" className="object-cover" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{p.name}</span>
                      <span className="text-muted-foreground">{formatPrice(p.price)}</span>
                    </span>
                  </Link>
                ))}
              </li>
            ))}
            {pending && (
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> Berater schreibt …
              </li>
            )}
          </ol>

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {EXAMPLES.map((e) => (
                <button key={e} onClick={() => send(e)} className="rounded-full border px-3 py-1 text-xs hover:bg-muted">
                  {e}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t p-3">
            <label htmlFor="chat-eingabe" className="sr-only">Nachricht</label>
            <Input id="chat-eingabe" ref={inputRef} value={input} maxLength={500} onChange={(e) => setInput(e.target.value)} placeholder="Ihre Frage …" disabled={pending} />
            <Button type="submit" size="icon" aria-label="Senden" disabled={pending || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </section>
      )}
    </>
  );
}
