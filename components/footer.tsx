import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-24 border-t bg-muted/40">
      <div className="container mx-auto grid gap-8 px-4 py-10 text-sm text-muted-foreground md:grid-cols-3">
        <div>
          <p className="mb-2 font-semibold text-foreground">Lumen Shop</p>
          <p>Ein Portfolio-Projekt: Next.js 15, React 19, TypeScript, Supabase (PostgreSQL, Auth, RLS) und Tailwind CSS.</p>
        </div>
        <nav aria-label="Shop">
          <p className="mb-2 font-semibold text-foreground">Shop</p>
          <ul className="space-y-1">
            <li><Link className="hover:text-foreground" href="/produkte">Alle Produkte</Link></li>
            <li><Link className="hover:text-foreground" href="/kategorien">Kategorien</Link></li>
            <li><Link className="hover:text-foreground" href="/warenkorb">Warenkorb</Link></li>
          </ul>
        </nav>
        <div>
          <p className="mb-2 font-semibold text-foreground">Code</p>
          <a className="hover:text-foreground" href="https://github.com/barry156/e-commerce-supabase">
            github.com/barry156/e-commerce-supabase
          </a>
        </div>
      </div>
    </footer>
  );
}
