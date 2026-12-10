import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import AddToCart from '@/components/add-to-cart';
import ProductGrid from '@/components/product-grid';
import { getCategories, getProductBySlug, getProducts } from '@/lib/catalog';
import { FREE_SHIPPING_THRESHOLD, formatPrice } from '@/lib/pricing';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: 'Produkt nicht gefunden' };
  return {
    title: product.name,
    description: product.description ?? undefined,
    openGraph: { images: product.image_url ? [product.image_url] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const [categories, related] = await Promise.all([
    getCategories(),
    product.category_id ? getProducts({ categoryId: product.category_id, limit: 5 }) : Promise.resolve([]),
  ]);
  const category = categories.find((c) => c.id === product.category_id);

  return (
    <div className="container mx-auto px-4 py-10">
      <nav aria-label="Brotkrumen" className="mb-6 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/produkte" className="hover:text-foreground">Produkte</Link></li>
          {category && (
            <>
              <ChevronRight aria-hidden className="h-4 w-4" />
              <li><Link href={`/kategorien/${category.slug}`} className="hover:text-foreground">{category.name}</Link></li>
            </>
          )}
          <ChevronRight aria-hidden className="h-4 w-4" />
          <li aria-current="page" className="text-foreground">{product.name}</li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
          {product.image_url && (
            <Image src={product.image_url} alt={product.name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{product.name}</h1>
            <p className="mt-3 text-3xl font-bold text-primary">{formatPrice(product.price)}</p>
            <p className="mt-1 text-sm text-muted-foreground">inkl. MwSt., zzgl. Versand</p>
          </div>
          {product.description && <p className="leading-relaxed text-muted-foreground">{product.description}</p>}
          <p className={product.stock > 0 ? 'text-sm font-medium text-primary' : 'text-sm font-medium text-destructive'}>
            {product.stock > 0 ? `Auf Lager (${product.stock} Stück)` : 'Nicht verfügbar'}
          </p>
          <AddToCart product={product} />
          <ul className="grid gap-3 rounded-xl border p-4 text-sm">
            <li className="flex items-center gap-3"><Truck aria-hidden className="h-5 w-5 text-primary" />Kostenloser Versand ab {formatPrice(FREE_SHIPPING_THRESHOLD)}</li>
            <li className="flex items-center gap-3"><RotateCcw aria-hidden className="h-5 w-5 text-primary" />30 Tage Rückgaberecht</li>
            <li className="flex items-center gap-3"><ShieldCheck aria-hidden className="h-5 w-5 text-primary" />Preise und Bestand werden serverseitig geprüft</li>
          </ul>
        </div>
      </div>

      {related.filter((p) => p.id !== product.id).length > 0 && (
        <section aria-labelledby="aehnlich" className="mt-20">
          <h2 id="aehnlich" className="mb-6 text-2xl font-bold">Das könnte Ihnen auch gefallen</h2>
          <ProductGrid products={related.filter((p) => p.id !== product.id).slice(0, 4)} />
        </section>
      )}
    </div>
  );
}
