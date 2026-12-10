'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import OrderSummary from '@/components/order-summary';
import { useAuth } from '@/contexts/auth-context';
import { useCart } from '@/contexts/cart-context';
import { type ShippingErrors, type ShippingForm, validateShipping } from '@/lib/checkout';
import { placeOrder } from '@/lib/orders';
import { formatPrice } from '@/lib/pricing';

const FIELDS: { name: keyof ShippingForm; label: string; type?: string; autoComplete: string; wide?: boolean }[] = [
  { name: 'firstName', label: 'Vorname', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Nachname', autoComplete: 'family-name' },
  { name: 'email', label: 'E-Mail', type: 'email', autoComplete: 'email', wide: true },
  { name: 'phone', label: 'Telefon', type: 'tel', autoComplete: 'tel', wide: true },
  { name: 'street', label: 'Straße und Hausnummer', autoComplete: 'street-address', wide: true },
  { name: 'postalCode', label: 'Postleitzahl', autoComplete: 'postal-code' },
  { name: 'city', label: 'Stadt', autoComplete: 'address-level2' },
  { name: 'country', label: 'Land', autoComplete: 'country-name', wide: true },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user, authAvailable, loading: authLoading } = useAuth();
  const { lines, ready, subtotal, shipping, total, refresh, clear } = useCart();
  const [form, setForm] = useState<ShippingForm>({
    firstName: '', lastName: '', email: '', phone: '', street: '', postalCode: '', city: '', country: 'Deutschland',
  });
  const [errors, setErrors] = useState<ShippingErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.email) setForm((f) => (f.email ? f : { ...f, email: user.email! }));
  }, [user]);

  useEffect(() => {
    if (ready && !submitting && lines.length === 0) router.replace('/warenkorb');
  }, [ready, lines.length, submitting, router]);

  if (!ready || authLoading) return null;

  if (authAvailable && !user) {
    return (
      <div className="container mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Bitte melden Sie sich an</h1>
        <p className="mt-2 text-muted-foreground">Ihr Warenkorb bleibt erhalten und wird nach der Anmeldung übernommen.</p>
        <Button asChild className="mt-8"><Link href="/anmelden?weiter=/kasse">Anmelden</Link></Button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, errors: found } = validateShipping(form);
    setErrors(found);
    if (!data) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const orderId = await placeOrder(data, lines);
      if (authAvailable) await refresh(); // the database already emptied the cart
      else await clear();
      router.push(`/bestellungen?neu=${orderId}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Die Bestellung ist fehlgeschlagen.');
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">Kasse</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <form noValidate onSubmit={handleSubmit} className="rounded-2xl border p-6" aria-labelledby="lieferadresse">
          <h2 id="lieferadresse" className="mb-6 text-lg font-semibold">Lieferadresse</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <div key={f.name} className={f.wide ? 'sm:col-span-2' : undefined}>
                <Label htmlFor={f.name}>{f.label}</Label>
                <Input
                  id={f.name}
                  name={f.name}
                  type={f.type ?? 'text'}
                  autoComplete={f.autoComplete}
                  value={form[f.name]}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  aria-invalid={Boolean(errors[f.name])}
                  aria-describedby={errors[f.name] ? `${f.name}-fehler` : undefined}
                  className="mt-1.5"
                />
                {errors[f.name] && <p id={`${f.name}-fehler`} className="mt-1 text-sm text-destructive">{errors[f.name]}</p>}
              </div>
            ))}
          </div>
          <Button type="submit" size="lg" className="mt-8 w-full" disabled={submitting}>
            {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Bestellung wird gesendet …</> : `Zahlungspflichtig bestellen (${formatPrice(total)})`}
          </Button>
          {!authAvailable && <p className="mt-3 text-center text-sm text-muted-foreground">Demo: Es wird keine echte Bestellung ausgelöst.</p>}
        </form>
        <OrderSummary subtotal={subtotal} shipping={shipping} total={total}>
          <ul className="mb-4 space-y-2 border-b pb-4 text-sm">
            {lines.map((l) => (
              <li key={l.productId} className="flex justify-between gap-4">
                <span>{l.quantity} × {l.product.name}</span>
                <span className="shrink-0">{formatPrice(l.product.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
        </OrderSummary>
      </div>
    </div>
  );
}
