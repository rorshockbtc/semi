import React from 'react';
import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import PersistAllClient from '@/components/persist/PersistAllClient';

export const metadata: Metadata = {
  title: 'Persist — Full Album Direct Stream',
  description: 'Direct unrestricted playback for all 14 tracks of Semi’s Persist.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function PersistAllPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1 bg-[var(--a-bg)]">
        <PersistAllClient />
      </main>
      <SiteFooter />
    </>
  );
}
