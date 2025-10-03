import './globals.css';
import Image from 'next/image';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'MAFAC',
  description: 'Aplicación para cálculo eficiente de cortes de barra',
  icons: {
    icon: '/img/logo-mafac.ico',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-gray-100 text-gray-900 font-sans">
      <header className="bg-gray-800 text-white px-6 py-4 flex items-center gap-4 shadow">
        <Image
          src="/img/logo-mafac.png"
          alt="MAFAC logo"
          width={40}
          height={40}
          priority
        />
      <h1 className="text-xl font-semibold tracking-tight text-gray-200">
        MAFAC – Herramienta de corte
      </h1>
      </header>
        <main className="p-4">{children}</main>
      </body>
    </html>
  );
}
