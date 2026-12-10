import { FREE_SHIPPING_THRESHOLD, formatPrice } from '@/lib/pricing';

interface Props {
  subtotal: number;
  shipping: number;
  total: number;
  children?: React.ReactNode;
}

export default function OrderSummary({ subtotal, shipping, total, children }: Props) {
  const missing = FREE_SHIPPING_THRESHOLD - subtotal;
  return (
    <section aria-labelledby="uebersicht" className="rounded-2xl border bg-card p-6 lg:sticky lg:top-24">
      <h2 id="uebersicht" className="mb-4 text-lg font-semibold">Bestellübersicht</h2>
      {children}
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">Zwischensumme</dt><dd>{formatPrice(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">Versand</dt><dd>{shipping === 0 ? 'Kostenlos' : formatPrice(shipping)}</dd></div>
        <div className="flex justify-between border-t pt-3 text-base font-bold"><dt>Gesamt</dt><dd>{formatPrice(total)}</dd></div>
      </dl>
      {missing > 0 && subtotal > 0 && (
        <p className="mt-4 rounded-md bg-accent p-3 text-sm text-accent-foreground">
          Noch {formatPrice(missing)} bis zum kostenlosen Versand.
        </p>
      )}
    </section>
  );
}
