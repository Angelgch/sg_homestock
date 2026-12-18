import Image from 'next/image';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="border-b-2 border-black bg-white">
      <Link href="/" className="mx-auto flex max-w-md items-center justify-center gap-3 px-4 py-3">
        <Image src="/logo.png" alt="Logo de SG Homestock" width={44} height={44} priority />
        <span className="text-xl font-black tracking-tight">SG HOMESTOCK</span>
      </Link>
    </header>
  );
}
