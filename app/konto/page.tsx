"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Package, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function AccountPage() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (!user) {
      router.push('/anmelden');
    }
  }, [user, router]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">Mein Konto</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profil
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">E-Mail</p>
              <p className="font-medium">{user.email}</p>
            </div>
            <Button variant="outline" className="w-full" onClick={handleSignOut}>
              Abmelden
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <Link href="/bestellungen">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Bestellungen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Verfolgen Sie Ihre Bestellungen und sehen Sie Ihren Bestellverlauf
              </p>
            </CardContent>
          </Link>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <Link href="/warenkorb">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Warenkorb
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Sehen Sie sich Ihren Warenkorb an und schließen Sie Ihre Bestellung ab
              </p>
            </CardContent>
          </Link>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Hilfe & Support</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-muted-foreground">
            Benötigen Sie Hilfe? Nutzen Sie unseren KI-Chat-Assistenten (unten rechts) oder kontaktieren Sie uns.
          </p>
          <div className="pt-4 space-y-2 text-sm">
            <p>✓ Kostenloser Versand ab 50€</p>
            <p>✓ 30 Tage Rückgaberecht</p>
            <p>✓ Sichere Zahlung</p>
            <p>✓ Schnelle Lieferung</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
