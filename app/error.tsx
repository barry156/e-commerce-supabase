'use client';

import { Button } from '@/components/ui/button';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="container mx-auto flex flex-col items-center px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">Etwas ist schiefgelaufen</h1>
      <p className="mt-3 max-w-md text-muted-foreground">{error.message || 'Bitte versuchen Sie es erneut.'}</p>
      <Button className="mt-8" onClick={reset}>Erneut versuchen</Button>
    </div>
  );
}
