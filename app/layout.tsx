import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/contexts/auth-context';
import { CartProvider } from '@/contexts/cart-context';
import { Toaster } from '@/components/ui/sonner';
import Navigation from '@/components/navigation';
import Footer from '@/components/footer';
import DemoBanner from '@/components/demo-banner';
import ChatWidget from '@/components/chat-widget';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Lumen Shop – Elektronik, Mode, Sport & Haushalt', template: '%s | Lumen Shop' },
  description: 'Demo-Shop mit Next.js 15, Supabase und KI-Einkaufsberater – Portfolio-Projekt von Mamadou Siradio Barry.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className={`${inter.className} flex min-h-screen flex-col`}>
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Zum Inhalt springen
        </a>
        <AuthProvider>
          <CartProvider>
            <DemoBanner />
            <Navigation />
            <main id="inhalt" className="flex-1">
              {children}
            </main>
            <Footer />
            <ChatWidget />
            <Toaster position="bottom-left" />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
