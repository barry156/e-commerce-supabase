# Lumen Shop – E-Commerce mit Next.js 15 & Supabase

**Live-Demo: [lumen-shop-one.vercel.app](https://lumen-shop-one.vercel.app)**

Ein vollständiger Online-Shop als Portfolio-Projekt: Katalog mit Suche und Filtern, Warenkorb, Checkout, Bestellhistorie, Admin-Bereich und ein Einkaufsberater (OpenAI oder regelbasiert).

**Läuft auch ohne Backend:** Ohne Supabase-Zugangsdaten startet der Shop im Demo-Modus (Katalog aus `lib/demo-data.json`, Warenkorb und Bestellungen im `localStorage`).

![Startseite](docs/startseite.jpg)

| Katalog mit Filtern in der URL | Einkaufsberater |
| --- | --- |
| ![Produkte](docs/produkte.jpg) | ![Berater](docs/berater.jpg) |

## Tech-Stack

- **Next.js 15** (App Router, Server Components, Route Handler), **React 19**, **TypeScript** (strict)
- **Supabase**: PostgreSQL, Auth, Row Level Security, eine `plpgsql`-Funktion für den Checkout
- **Tailwind CSS** + Radix-UI-Komponenten (shadcn/ui)
- **Zod** für Validierung, **Vitest** für Unit-Tests, **GitHub Actions** für CI

## Was dieses Projekt zeigt

### Sicherheit
- **OpenAI-Schlüssel nur auf dem Server.** Die erste Version las `NEXT_PUBLIC_OPENAI_API_KEY` im Browser – damit war der Schlüssel für jeden Besucher sichtbar. Jetzt ruft der Browser `/api/chat` auf (Eingabe-Validierung mit Zod, Rate-Limit, Timeout).
- **Preise und Bestand werden in der Datenbank berechnet.** Früher schickte der Browser die Gesamtsumme und verringerte den Lagerbestand selbst. Jetzt liest `place_order()` den Warenkorb, nimmt die Preise aus der Tabelle `products`, sperrt die Zeilen (`FOR UPDATE`) gegen Überverkauf und schreibt die Bestellung in einer Transaktion.
- **Admin-Rechte über `app_metadata.role`.** Vorher durfte jeder angemeldete Nutzer Produkte anlegen und löschen. Die RLS-Policies prüfen jetzt `is_admin()`; die Rolle kann nur mit dem Service-Key gesetzt werden.
- Kein Open Redirect bei `?weiter=`, eingeschränkte Bild-Hosts, Security-Header.

Details: [`supabase/migrations/20261210120000_harden_security.sql`](supabase/migrations/20261210120000_harden_security.sql)

### Architektur
- **Katalogseiten als Server Components**: schneller erster Aufruf, SEO-Metadaten pro Produkt, Filter und Sortierung in der URL (teilbar, Zurück-Taste funktioniert).
- **Ein gemeinsamer Warenkorb-Context** statt mehrerer unabhängiger Kopien (vorher aktualisierte sich das Warenkorb-Symbol nicht). Gast-Warenkorb wird nach der Anmeldung mit dem Konto-Warenkorb zusammengeführt.
- **Reine Funktionen für die Geschäftslogik** (`lib/cart.ts`, `lib/pricing.ts`, `lib/catalog.ts`) – getrennt von React und von Supabase und deshalb einfach testbar.
- Fehler aus Supabase werden angezeigt statt stillschweigend durch Beispieldaten ersetzt.

### Barrierefreiheit & UX
- Skip-Link, sichtbarer Fokus, `aria-live` für Mengen und Chat, beschriftete Icon-Buttons, Formularfehler mit `aria-invalid`/`aria-describedby`
- Funktionierendes mobiles Menü, Lade-Skelette, Leer- und Fehlerzustände, `prefers-reduced-motion`
- Keine erfundenen Bewertungen mehr (vorher: fünf Sterne und „128 Bewertungen“ bei jedem Produkt)

## Lokal starten

```bash
npm install
npm run dev          # http://localhost:3000 – Demo-Modus
```

Mit Supabase: `.env.example` nach `.env.local` kopieren, URL und Anon-Key eintragen, dann die Migrationen in `supabase/migrations/` und `supabase/seed.sql` ausführen (Supabase CLI oder SQL-Editor). Einen Admin anlegen:

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'
where email = 'ihre@adresse.de';
```

## Qualität

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

Die gleichen Schritte laufen in GitHub Actions bei jedem Push.

## Projektstruktur

```
app/                 Seiten (App Router) und /api/chat
components/          UI-Komponenten, Admin-Bereich
contexts/            Auth- und Warenkorb-Context
lib/                 Katalog, Warenkorb-Logik, Preise, Checkout, Bestellungen
supabase/            Migrationen und Seed-Daten
tests/               Vitest-Unit-Tests
```

---

Mamadou Siradio Barry · [github.com/barry156](https://github.com/barry156)
