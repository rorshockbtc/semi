import React from 'react';
import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import ElectricIndexClient from '@/components/electric/ElectricIndexClient';
import { ELECTRIC_ALBUM_META } from '@/data/electric-songs';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Electric — Semi & Cubby',
  description: ELECTRIC_ALBUM_META.subtitle,
  alternates: {
    canonical: '/electric',
  },
  openGraph: {
    title: 'Semi & Cubby — Electric',
    description: ELECTRIC_ALBUM_META.subtitle,
    url: `${SITE_URL}/electric`,
    type: 'music.album',
    images: [
      {
        url: ELECTRIC_ALBUM_META.coverSrc,
        width: 1400,
        height: 1400,
        alt: 'Semi & Cubby — Electric album cover',
      },
    ],
  },
};

export default function ElectricPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <ElectricIndexClient />
      </main>
      <SiteFooter />
    </>
  );
}
