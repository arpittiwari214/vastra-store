import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppCTA } from '@/components/layout/WhatsAppCTA';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { BottomNav } from '@/components/layout/BottomNav';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Vastra | Luxury Indian Ethnic Wear',
  description: 'Handwoven luxury ethnic wear, preserving generations of Indian craftsmanship.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="antialiased min-h-screen flex flex-col bg-neutral-50 text-neutral-900">
        <AnnouncementBar />
        <Header />
        <main className="flex-grow pb-14 md:pb-0">
          {children}
        </main>
        <Footer />
        <WhatsAppCTA />
        <CartDrawer />
        <BottomNav />
      </body>
    </html>
  );
}
