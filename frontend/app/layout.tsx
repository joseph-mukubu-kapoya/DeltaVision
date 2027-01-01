import type { Metadata } from 'next';
import { DM_Sans, DM_Mono } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';

const xirod = localFont({
  src: './fonts/Xirod.otf',
  variable: '--font-xirod',
  display: 'swap',
});

const body = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const mono = DM_Mono({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DeltaVision — Analyse de fréquentation et comptage',
  description:
    'Analysez une vidéo de surveillance pour compter les personnes, mesurer la fréquentation et détecter les situations de forte affluence.',
  keywords: ['comptage de personnes', 'gestion des files d’attente', 'analyse de fréquentation', 'YOLOv8'],
  openGraph: {
    title: 'DeltaVision',
    description: 'Analyse vidéo et suivi de fréquentation pour les commerces, les événements et les établissements de santé.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${body.variable} ${mono.variable} ${xirod.variable}`}>
      <body className="bg-cv-black text-cv-text font-body antialiased">
        {children}
      </body>
    </html>
  );
}
