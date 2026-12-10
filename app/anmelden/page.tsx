'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/auth-context';

/** Only allow redirects inside this site (no open redirect via ?weiter=https://…). */
const safeTarget = (target: string | null) => (target?.startsWith('/') && !target.startsWith('//') ? target : '/');

function AuthForms() {
  const router = useRouter();
  const target = safeTarget(useSearchParams().get('weiter'));
  const { signIn, signUp, authAvailable } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authAvailable) {
    return (
      <div className="rounded-2xl border p-6 text-center">
        <p className="font-medium">Im Demo-Modus gibt es keine Benutzerkonten.</p>
        <p className="mt-2 text-sm text-muted-foreground">Warenkorb und Bestellungen funktionieren trotzdem – sie werden in Ihrem Browser gespeichert.</p>
        <Button asChild className="mt-6"><Link href="/produkte">Weiter einkaufen</Link></Button>
      </div>
    );
  }

  const submit = (mode: 'login' | 'register') => async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get('email'));
    const password = String(data.get('password'));
    setError(null);

    if (mode === 'register') {
      if (password.length < 8) return setError('Das Passwort muss mindestens 8 Zeichen haben.');
      if (password !== data.get('confirm')) return setError('Die Passwörter stimmen nicht überein.');
    }

    setPending(true);
    try {
      if (mode === 'login') {
        await signIn(email, password);
        toast.success('Willkommen zurück!');
      } else {
        await signUp(email, password);
        toast.success('Konto erstellt. Bitte bestätigen Sie ggf. Ihre E-Mail-Adresse.');
      }
      router.push(target);
    } catch (err) {
      setError(err instanceof Error && err.message.includes('Invalid login') ? 'E-Mail oder Passwort ist falsch.' : (err as Error).message);
    } finally {
      setPending(false);
    }
  };

  const field = (id: string, label: string, type: string, autoComplete: string) => (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id.split('-')[1]} type={type} autoComplete={autoComplete} required className="mt-1.5" />
    </div>
  );

  return (
    <Tabs defaultValue="login" onValueChange={() => setError(null)}>
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="login">Anmelden</TabsTrigger>
        <TabsTrigger value="register">Registrieren</TabsTrigger>
      </TabsList>
      {error && <p role="alert" className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <TabsContent value="login">
        <form onSubmit={submit('login')} className="space-y-4 rounded-2xl border p-6">
          {field('login-email', 'E-Mail', 'email', 'email')}
          {field('login-password', 'Passwort', 'password', 'current-password')}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Anmelden
          </Button>
        </form>
      </TabsContent>
      <TabsContent value="register">
        <form onSubmit={submit('register')} className="space-y-4 rounded-2xl border p-6">
          {field('register-email', 'E-Mail', 'email', 'email')}
          {field('register-password', 'Passwort (mind. 8 Zeichen)', 'password', 'new-password')}
          {field('register-confirm', 'Passwort wiederholen', 'password', 'new-password')}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Konto erstellen
          </Button>
        </form>
      </TabsContent>
    </Tabs>
  );
}

export default function LoginPage() {
  return (
    <div className="container mx-auto max-w-md px-4 py-16">
      <h1 className="mb-8 text-center text-3xl font-bold tracking-tight">Ihr Konto</h1>
      <Suspense><AuthForms /></Suspense>
    </div>
  );
}
