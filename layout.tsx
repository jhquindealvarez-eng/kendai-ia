import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Kendai — Global AI Platform',
  description:
    'Plataforma internacional de inteligencia artificial multimodal. Conversa, analiza imágenes y documentos, programa y crea sin límites.',
  openGraph: {
    title: 'Kendai — Global AI Platform',
    description: 'Inteligencia artificial avanzada, rápida y multilingüe.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-white text-neutral-900 antialiased`}>
        {children}
      </body>
    </html>
  );
}