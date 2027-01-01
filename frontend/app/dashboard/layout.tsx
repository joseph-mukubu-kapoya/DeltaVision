import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Analyse de fréquentation | DeltaVision',
  description:
    'Analysez les flux de personnes, la fréquentation des zones et les alertes à partir de vos vidéos.',
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
