import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import ElectricTrackClient from '@/components/electric/ElectricTrackClient';
import { ELECTRIC_TRACKS, getElectricTrack } from '@/data/electric-songs';
import { SITE_URL } from '@/lib/seo';

export function generateStaticParams() {
  return ELECTRIC_TRACKS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const track = getElectricTrack(slug);
  if (!track) return {};
  return {
    title: `${track.title} — Semi & Cubby (Electric)`,
    description: track.tagline,
    alternates: { canonical: `/electric/${track.slug}` },
    openGraph: {
      title: `${track.title} — Semi & Cubby (Electric)`,
      description: track.tagline,
      url: `${SITE_URL}/electric/${track.slug}`,
      type: 'music.song',
      images: [{ url: track.photoSrc, width: 1200, height: 1600, alt: track.photoAlt }],
    },
  };
}

export default async function ElectricTrackPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const track = getElectricTrack(slug);
  if (!track) notFound();

  const idx = ELECTRIC_TRACKS.findIndex((t) => t.slug === slug);
  const prevTrack = ELECTRIC_TRACKS[(idx - 1 + ELECTRIC_TRACKS.length) % ELECTRIC_TRACKS.length];
  const nextTrack = ELECTRIC_TRACKS[(idx + 1) % ELECTRIC_TRACKS.length];

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <ElectricTrackClient track={track} prevTrack={prevTrack} nextTrack={nextTrack} />
      </main>
      <SiteFooter />
    </>
  );
}
