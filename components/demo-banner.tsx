import { isSupabaseConfigured } from '@/lib/supabase/client';

export default function DemoBanner() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="bg-accent px-4 py-2 text-center text-sm text-accent-foreground">
      <strong>Demo-Modus:</strong> Warenkorb und Bestellungen werden nur in Ihrem Browser gespeichert. Es wird nichts verkauft.
    </div>
  );
}
