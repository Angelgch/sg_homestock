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
            <NavMenu houseName={session.houseName} member={session.member} />
            <div className="md:pl-64">
              <main className="mx-auto w-full max-w-md px-4 pt-6 pb-10 md:max-w-4xl md:px-8 md:pt-10">
                <HouseInfo />
                <Sync>{children}</Sync>
              </main>
            </div>
          </StoreProvider>
        ) : (
          <>
            <Header />
            <main className="mx-auto max-w-md px-4 pt-6 pb-10"><Onboarding /></main>
          </>
        )}
      </body>
    </html>
  );
}
