import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Category } from '@/lib/types';

export default function CategoryTiles({ categories }: { categories: Category[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {categories.map((c) => (
        <li key={c.id}>
          <Link
            href={`/produkte?kategorie=${c.slug}`}
            className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-muted"
          >
            {c.image_url && (
              <Image src={c.image_url} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-xl font-semibold">{c.name}</p>
              {c.description && <p className="mt-1 text-sm text-white/85">{c.description}</p>}
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium">
                Entdecken <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
