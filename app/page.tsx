import Link from 'next/link';
import { ArrowRight, MessageCircle, RotateCcw, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CategoryTiles from '@/components/category-tiles';
import ProductGrid from '@/components/product-grid';
import { getCategories, getProducts } from '@/lib/catalog';
import { FREE_SHIPPING_THRESHOLD, formatPrice } from '@/lib/pricing';

// Refresh the catalogue at most once a minute when Supabase is used
export const revalidate = 60;

export default async function HomePage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts({ sort: 'price-desc', limit: 8 })]);

  return (
    <>
      <section className="relative overflow-hidden border-b bg-gradient-to-br from-accent via-background to-background">
        <div className="container mx-auto grid gap-10 px-4 py-20 md:py-28 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="mb-4 inline-flex rounded-full border bg-background px-3 py-1 text-sm text-muted-foreground">
              Neu: KI-Einkaufsberater unten rechts
            </p>
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
              Gute Dinge für <span className="text-primary">jeden Tag</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Elektronik, Mode, Sport und Haushalt – sorgfältig ausgewählt, fair bepreist und schnell bei Ihnen.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/produkte">Jetzt einkaufen <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/kategorien">Kategorien</Link>
              </Button>
            </div>
          </div>
          <ul className="grid gap-4 text-sm">
            {[
              { icon: Truck, title: 'Versandkostenfrei', text: `ab ${formatPrice(FREE_SHIPPING_THRESHOLD)} Bestellwert` },
              { icon: RotateCcw, title: '30 Tage Rückgabe', text: 'ohne Wenn und Aber' },
              { icon: MessageCircle, title: 'Persönliche Beratung', text: 'durch unseren Einkaufsassistenten' },
            ].map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4 rounded-xl border bg-background/80 p-4 shadow-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary"><Icon aria-hidden className="h-5 w-5" /></span>
                <span><strong className="block text-foreground">{title}</strong><span className="text-muted-foreground">{text}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="kategorien" className="container mx-auto px-4 py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 id="kategorien" className="text-2xl font-bold tracking-tight md:text-3xl">Kategorien</h2>
          <Link href="/kategorien" className="text-sm font-medium text-primary hover:underline">Alle ansehen</Link>
        </div>
        <CategoryTiles categories={categories.slice(0, 4)} />
      </section>

      <section aria-labelledby="highlights" className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 id="highlights" className="text-2xl font-bold tracking-tight md:text-3xl">Highlights</h2>
          <Link href="/produkte" className="text-sm font-medium text-primary hover:underline">Alle Produkte</Link>
        </div>
        <ProductGrid products={products} />
      </section>
    </>
  );
}
