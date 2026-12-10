'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import OrderSummary from '@/components/order-summary';
import { useCart } from '@/contexts/cart-context';
import { formatPrice } from '@/lib/pricing';

export default function CartPage() {
  const { lines, ready, subtotal, shipping, total, setQuantity, remove } = useCart();

  const run = async (action: () => Promise<void>, error: string) => {
    try {
      await action();
    } catch {
      toast.error(error);
    }
  };

  if (!ready) {
    return (
      <div className="container mx-auto px-4 py-12" aria-busy="true">
        <Skeleton className="mb-8 h-10 w-48" />
        <Skeleton className="h-32 w-full max-w-2xl" />
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="container mx-auto flex flex-col items-center px-4 py-24 text-center">
        <ShoppingBag aria-hidden className="h-14 w-14 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-bold">Ihr Warenkorb ist leer</h1>
        <p className="mt-2 text-muted-foreground">Entdecken Sie unsere Produkte und legen Sie etwas in den Warenkorb.</p>
        <Button asChild className="mt-8"><Link href="/produkte">Produkte entdecken</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">Warenkorb</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <ul className="h-fit divide-y rounded-2xl border">
          {lines.map(({ productId, quantity, product }) => (
            <li key={productId} className="flex gap-4 p-4 sm:p-6">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                {product.image_url && <Image src={product.image_url} alt="" fill sizes="96px" className="object-cover" />}
              </div>
              <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <Link href={`/produkte/${product.slug}`} className="font-semibold hover:underline">{product.name}</Link>
                  <p className="text-sm text-muted-foreground">{formatPrice(product.price)} pro Stück</p>
                </div>
                <div className="flex items-center gap-3">
                  <div role="group" aria-label={`Menge für ${product.name}`} className="flex items-center rounded-md border">
                    <Button variant="ghost" size="icon" aria-label="Menge verringern" disabled={quantity <= 1}
                      onClick={() => run(() => setQuantity(productId, quantity - 1), 'Menge konnte nicht geändert werden')}>
                      <Minus className="h-4 w-4" />
                    </Button>
                    <output aria-live="polite" className="w-8 text-center text-sm font-medium">{quantity}</output>
                    <Button variant="ghost" size="icon" aria-label="Menge erhöhen" disabled={quantity >= product.stock}
                      onClick={() => run(() => setQuantity(productId, quantity + 1), 'Menge konnte nicht geändert werden')}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button variant="ghost" size="icon" aria-label={`${product.name} entfernen`}
                    onClick={() => run(() => remove(productId), 'Artikel konnte nicht entfernt werden')}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                  <p className="w-24 text-right font-semibold">{formatPrice(product.price * quantity)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <OrderSummary subtotal={subtotal} shipping={shipping} total={total}>
          <Button asChild size="lg" className="mb-6 w-full"><Link href="/kasse">Zur Kasse</Link></Button>
        </OrderSummary>
      </div>
    </div>
  );
}
