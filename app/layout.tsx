import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/contexts/auth-context';
import { Toaster } from '@/components/ui/sonner';
import Navigation from '@/components/navigation';
import ChatWidget from '@/components/chat-widget';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'E-Commerce Shop - Hochwertige Produkte Online',
  description: 'Entdecken Sie unser vielfältiges Sortiment an hochwertigen Produkten. Schneller Versand und exzellenter Kundenservice.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body className={inter.className}>
        <AuthProvider>
          <Navigation />
          <main className="min-h-screen">
            {children}
          </main>
          <ChatWidget />
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
