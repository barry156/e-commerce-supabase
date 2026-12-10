'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { Loader2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Category } from '@/lib/types';

/** Search, category and sort live in the URL, so results can be shared and bookmarked. */
export default function CatalogFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (params.get('fokus') === 'suche') inputRef.current?.focus();
  }, [params]);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    next.delete('fokus');
    if (value) next.set(key, value);
    else next.delete(key);
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  // Debounce typing in the search field
  useEffect(() => {
    if ((params.get('q') ?? '') === query) return;
    const id = setTimeout(() => update('q', query.trim() || null), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-8 grid gap-4 md:grid-cols-[1fr_240px_220px]">
      <div>
        <Label htmlFor="suche" className="sr-only">Produkte suchen</Label>
        <div className="relative">
          <Search aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="suche"
            ref={inputRef}
            type="search"
            placeholder="Produkte suchen …"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
          {pending && <Loader2 aria-label="Wird geladen" className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />}
        </div>
      </div>
      <div>
        <Label htmlFor="kategorie" className="sr-only">Kategorie</Label>
        <Select value={params.get('kategorie') ?? 'alle'} onValueChange={(v) => update('kategorie', v === 'alle' ? null : v)}>
          <SelectTrigger id="kategorie"><SelectValue placeholder="Kategorie" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="alle">Alle Kategorien</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="sortierung" className="sr-only">Sortierung</Label>
        <Select value={params.get('sort') ?? 'name'} onValueChange={(v) => update('sort', v === 'name' ? null : v)}>
          <SelectTrigger id="sortierung"><SelectValue placeholder="Sortieren" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="name">Name (A–Z)</SelectItem>
            <SelectItem value="price-asc">Günstigste zuerst</SelectItem>
            <SelectItem value="price-desc">Teuerste zuerst</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </form>
  );
}
