'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Minus, Plus, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/cart-context';
import type { Product } from '@/lib/types';

export default function AddToCart({ product }: { product: Product }) {
  const router = useRouter();
  const { add, lines } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [pending, setPending] = useState(false);

  const inCart = lines.find((l) => l.productId === product.id)?.quantity ?? 0;
  const available = Math.max(0, product.stock - inCart);

  if (product.stock === 0) {
    return <p className="rounded-md bg-muted p-4 text-center font-medium">Dieser Artikel ist leider ausverkauft.</p>;
  }

  const handleAdd = async () => {
    setPending(true);
    try {
      await add({ id: product.id, name: product.name, slug: product.slug, price: product.price, image_url: product.image_url, stock: product.stock }, quantity);
      toast.success(`${quantity} × ${product.name} im Warenkorb`, { action: { label: 'Ansehen', onClick: () => router.push('/warenkorb') } });
      setQuantity(1);
    } catch {
      toast.error('Der Artikel konnte nicht hinzugefügt werden');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span id="menge-label" className="text-sm font-medium">Menge</span>
        <div role="group" aria-labelledby="menge-label" className="flex items-center rounded-md border">
          <Button variant="ghost" size="icon" aria-label="Menge verringern" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1}>
            <Minus className="h-4 w-4" />
          </Button>
          <output aria-live="polite" className="w-10 text-center font-medium">{quantity}</output>
          <Button variant="ghost" size="icon" aria-label="Menge erhöhen" onClick={() => setQuantity((q) => Math.min(available, q + 1))} disabled={quantity >= available}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <Button size="lg" className="w-full" onClick={handleAdd} disabled={pending || available === 0}>
        <ShoppingCart className="mr-2 h-5 w-5" />
        {available === 0 ? 'Maximale Menge im Warenkorb' : 'In den Warenkorb'}
      </Button>
      {inCart > 0 && (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Check className="h-4 w-4 text-primary" /> {inCart} bereits im Warenkorb
        </p>
      )}
    </div>
  );
}
