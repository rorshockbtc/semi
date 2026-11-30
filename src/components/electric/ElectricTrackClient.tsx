'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Lock, Pause, Play } from 'lucide-react';
import VintageFloralScrollCanvas from '@/art/VintageFloralScrollCanvas';
import PersistAccessGate from '@/components/persist/PersistAccessGate';
import { usePersistAccess } from '@/components/persist/usePersistAccess';
import { useAudioPlayer, type DockTrack } from '@/context/AudioPlayerContext';
import {
  ELECTRIC_ALBUM_META,
  ELECTRIC_TRACKS,
  type ElectricTrack,
} from '@/data/electric-songs';

const wrap =
  'relative z-10 mx-auto max-w-[1160px] pl-[max(1.25rem,env(safe-area-inset-left,0px))] pr-[max(1.25rem,env(safe-area-inset-right,0px))] sm:px-8 lg:px-12';

export default function ElectricTrackClient({
  track,
  prevTrack,
  nextTrack,
}: {
  track: ElectricTrack;
  prevTrack: ElectricTrack;
  nextTrack: ElectricTrack;
}) {
  const access = usePersistAccess();
  const { currentTrack, isPlaying, playStreamQueue } = useAudioPlayer();

  const electricQueue: DockTrack[] = useMemo(() => {
    if (!access.token) return [];
    return ELECTRIC_TRACKS.map((t) => ({
      number: t.number,
      slug: t.slug,
      title: t.title,
      subtitle: `Semi & Cubby · Electric`,
      duration: t.duration,
      mp3Src: `/api/electric/audio/${t.slug}?token=${encodeURIComponent(access.token!)}`,
      href: `/electric/${t.slug}`,
      album: 'Electric',
      artworkSrc: ELECTRIC_ALBUM_META.coverSrc,
    }));
  }, [access.token]);

  const trackIdx = ELECTRIC_TRACKS.findIndex((t) => t.slug === track.slug);
  const playingThis = currentTrack.slug === track.slug && isPlaying;

  return (
    <div className="relative min-h-screen bg-[var(--a-bg)]">
      <VintageFloralScrollCanvas />

      <section className={`${wrap} pt-28 pb-16 sm:pt-36`}>
        <Link
          href="/electric"
          className="min-h-[44px] inline-flex items-center gap-2 text-[14px] font-semibold text-[#773219] hover:text-[#CE6023] no-underline transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Semi &amp; Cubby — Electric</span>
        </Link>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#773219]/20 bg-[var(--a-surface)] shadow-[0_24px_60px_-20px_rgba(119,50,25,0.28)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={track.photoSrc}
                alt={track.photoAlt}
                className="w-full aspect-[3/4] object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="font-code text-[13px] font-semibold uppercase tracking-[0.18em] text-[#CE6023]">
                {track.moodLabel} · {track.duration}
              </p>
              <h1 className="font-display text-4xl sm:text-6xl font-bold text-[var(--a-ink)]">
                {track.number} · {track.title}
              </h1>
              <p className="font-serif italic text-xl sm:text-2xl leading-relaxed text-[#773219]">
                {track.tagline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {access.unlocked && access.token ? (
                <button
                  type="button"
                  data-testid={`electric-track-play-${track.slug}`}
                  onClick={() => playStreamQueue(electricQueue, 'persist', Math.max(0, trackIdx))}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full bg-[#CE6023] hover:bg-[#773219] px-7 text-[15px] font-semibold text-white transition-colors"
                >
                  {playingThis ? (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      <span>Pause {track.title}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
                      <span>Play {track.title}</span>
                    </>
                  )}
                </button>
              ) : (
                <a
                  href="#track-gate"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#773219] hover:bg-[#CE6023] px-6 text-[15px] font-semibold text-[#FAF6EB] transition-colors"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Unlock with I/O Deluxe Edition</span>
                </a>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)]/95 p-6 sm:p-8 space-y-4">
              <p className="font-code text-[13px] font-semibold uppercase tracking-[0.18em] text-[#CE6023]">
                Liner Notes
              </p>
              {track.story.map((para, i) => (
                <p key={i} className="font-serif text-[19px] leading-[1.7] text-[var(--a-ink)]/90">
                  {para}
                </p>
              ))}
            </div>

            {!access.checking && !access.unlocked && (
              <div id="track-gate" className="scroll-mt-24">
                <PersistAccessGate access={access} compact />
              </div>
            )}
          </div>
        </div>
      </section>

      <nav className="relative z-10 border-t border-[var(--a-rule)] bg-[var(--a-surface)]/95" aria-label="More Electric songs">
        <div className={`${wrap} grid grid-cols-2 gap-4 py-8`}>
          <Link href={`/electric/${prevTrack.slug}`} className="group flex min-h-[56px] flex-col no-underline">
            <span className="inline-flex items-center gap-1.5 font-code text-[13px] text-[var(--a-muted)]">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Previous
            </span>
            <span className="mt-1 font-display text-[18px] sm:text-[22px] font-bold text-[var(--a-ink)] group-hover:text-[#CE6023] transition-colors">
              {prevTrack.title}
            </span>
          </Link>
          <Link href={`/electric/${nextTrack.slug}`} className="group flex min-h-[56px] flex-col items-end text-right no-underline">
            <span className="inline-flex items-center gap-1.5 font-code text-[13px] text-[var(--a-muted)]">
              Next <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="mt-1 font-display text-[18px] sm:text-[22px] font-bold text-[var(--a-ink)] group-hover:text-[#CE6023] transition-colors">
              {nextTrack.title}
            </span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
