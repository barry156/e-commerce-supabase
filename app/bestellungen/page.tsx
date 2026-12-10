'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { CheckCircle2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { listOrders } from '@/lib/orders';
import { formatPrice } from '@/lib/pricing';
import type { Order, OrderStatus } from '@/lib/types';

const STATUS: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: 'Eingegangen', className: 'bg-amber-100 text-amber-900' },
  processing: { label: 'In Bearbeitung', className: 'bg-sky-100 text-sky-900' },
  shipped: { label: 'Versendet', className: 'bg-indigo-100 text-indigo-900' },
  delivered: { label: 'Zugestellt', className: 'bg-emerald-100 text-emerald-900' },
  cancelled: { label: 'Storniert', className: 'bg-muted text-muted-foreground' },
};

function Orders() {
  const params = useSearchParams();
  const newOrderId = params.get('neu');
  const { user, authAvailable, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    listOrders(user?.id)
      .then(setOrders)
      .catch(() => setError('Bestellungen konnten nicht geladen werden.'));
  }, [user, authLoading]);

  if (authAvailable && !authLoading && !user) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted-foreground">Melden Sie sich an, um Ihre Bestellungen zu sehen.</p>
        <Button asChild className="mt-6"><Link href="/anmelden?weiter=/bestellungen">Anmelden</Link></Button>
      </div>
    );
  }
  if (error) return <p role="alert" className="text-destructive">{error}</p>;
  if (!orders) return <div aria-busy="true" className="space-y-4"><Skeleton className="h-28" /><Skeleton className="h-28" /></div>;

  return (
    <>
      {newOrderId && (
        <div role="status" className="mb-8 flex items-start gap-3 rounded-xl border border-primary/30 bg-accent p-4 text-accent-foreground">
          <CheckCircle2 aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
          <p><strong>Vielen Dank für Ihre Bestellung!</strong> Wir haben sie erhalten und bereiten den Versand vor.</p>
        </div>
      )}
      {orders.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <Package aria-hidden className="h-12 w-12 text-muted-foreground" />
          <p className="mt-4 text-muted-foreground">Sie haben noch keine Bestellungen.</p>
          <Button asChild className="mt-6"><Link href="/produkte">Jetzt einkaufen</Link></Button>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <li key={o.id} className={`rounded-2xl border p-6 ${o.id === newOrderId ? 'ring-2 ring-primary' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">Bestellung #{o.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-sm text-muted-foreground">{format(new Date(o.created_at), "d. MMMM yyyy 'um' HH:mm 'Uhr'", { locale: de })}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS[o.status]?.className ?? ''}`}>{STATUS[o.status]?.label ?? o.status}</span>
              </div>
              <ul className="mt-4 space-y-1 border-t pt-4 text-sm">
                {o.items.map((i, idx) => (
                  <li key={idx} className="flex justify-between gap-4">
                    <span>{i.quantity} × {i.name}</span>
                    <span>{formatPrice(i.price * i.quantity)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex justify-between border-t pt-4 font-semibold"><span>Gesamt (inkl. Versand)</span><span>{formatPrice(o.total)}</span></p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function OrdersPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">Meine Bestellungen</h1>
      <Suspense><Orders /></Suspense>
    </div>
  );
}
