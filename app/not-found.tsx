import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="container mx-auto flex flex-col items-center px-4 py-24 text-center">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-3xl font-bold">Seite nicht gefunden</h1>
      <p className="mt-3 text-muted-foreground">Diese Seite oder dieses Produkt gibt es nicht (mehr).</p>
      <Button asChild className="mt-8"><Link href="/produkte">Zu den Produkten</Link></Button>
    </div>
  );
}
