import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import Sync from '@/components/Sync';
import Onboarding from '@/components/Onboarding';
import HouseInfo from '@/components/HouseInfo';
import { StoreProvider } from '@/lib/store';
import { getSession } from '@/lib/session';
import './globals.css';

const geist = Geist({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SG Homestock',
  description: 'Inventario y lista de compras de la casa',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const main = 'mx-auto max-w-md px-4 pt-6 pb-28';

  return (
    <html lang="es">
      <body className={`${geist.className} antialiased`}>
        <Header />
        {session ? (
          <StoreProvider>
            <main className={main}>
              <HouseInfo />
              <Sync>{children}</Sync>
            </main>
            <BottomNav />
          </StoreProvider>
        ) : (
          <main className={main}><Onboarding /></main>
        )}
      </body>
    </html>
  );
}
