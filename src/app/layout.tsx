import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import Header from '@/components/Header';
import NavMenu from '@/components/NavMenu';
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

  return (
    <html lang="es">
      <body className={`${geist.className} antialiased`}>
        {session ? (
          <StoreProvider>
            <NavMenu houseName={session.houseName} member={session.member}>
              <HouseInfo />
              <Sync>{children}</Sync>
            </NavMenu>
          </StoreProvider>
        ) : (
          <>
            <Header />
            <main className="mx-auto max-w-md px-4 pb-10 pt-6"><Onboarding /></main>
          </>
        )}
      </body>
    </html>
  );
}
