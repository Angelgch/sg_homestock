import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import Sync from '@/components/Sync';
import { StoreProvider } from '@/lib/store';
import './globals.css';

const geist = Geist({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SG Homestock',
  description: 'Inventario y lista de compras de la casa',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${geist.className} antialiased`}>
        <StoreProvider>
          <Header />
          <main className="mx-auto max-w-md px-4 pt-6 pb-28"><Sync>{children}</Sync></main>
          <BottomNav />
        </StoreProvider>
      </body>
    </html>
  );
}
