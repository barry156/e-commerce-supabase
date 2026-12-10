'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, isAdmin, authAvailable } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace(authAvailable ? '/anmelden?weiter=/konto' : '/');
  }, [loading, user, authAvailable, router]);

  if (!user) return null;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Mein Konto</h1>
      <dl className="divide-y rounded-2xl border">
        <div className="flex justify-between gap-4 p-4"><dt className="text-muted-foreground">E-Mail</dt><dd className="font-medium">{user.email}</dd></div>
        <div className="flex justify-between gap-4 p-4"><dt className="text-muted-foreground">Kunde seit</dt><dd>{format(new Date(user.created_at), 'd. MMMM yyyy', { locale: de })}</dd></div>
        <div className="flex justify-between gap-4 p-4"><dt className="text-muted-foreground">Rolle</dt><dd>{isAdmin ? 'Administrator' : 'Kunde'}</dd></div>
      </dl>
      <div className="mt-8 flex gap-3">
        <Button asChild><Link href="/bestellungen">Meine Bestellungen</Link></Button>
        {isAdmin && <Button asChild variant="outline"><Link href="/admin">Zum Admin-Bereich</Link></Button>}
      </div>
    </div>
  );
}
