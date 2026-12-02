'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Disc3, Lock, Pause, Play } from 'lucide-react';
import VintageFloralScrollCanvas from '@/art/VintageFloralScrollCanvas';
import PersistAccessGate from '@/components/persist/PersistAccessGate';
import { usePersistAccess } from '@/components/persist/usePersistAccess';
import { useAudioPlayer, type DockTrack } from '@/context/AudioPlayerContext';
import { ELECTRIC_ALBUM_META, ELECTRIC_TRACKS } from '@/data/electric-songs';

const wrap =
  'relative z-10 mx-auto max-w-[1280px] pl-[max(1.25rem,env(safe-area-inset-left,0px))] pr-[max(1.25rem,env(safe-area-inset-right,0px))] sm:px-8 lg:px-12';

const BONUS_COUNT = ELECTRIC_TRACKS.filter((t) => t.number === 'Bonus').length;
const NUMBERED_COUNT = ELECTRIC_TRACKS.length - BONUS_COUNT;
const COUNT_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const NUMBERED_WORD = COUNT_WORDS[NUMBERED_COUNT] ?? String(NUMBERED_COUNT);

export default function ElectricIndexClient() {
  const access = usePersistAccess();
  const { currentTrack, isPlaying, hasStarted, playStreamQueue, pauseAudio, togglePlay } =
    useAudioPlayer();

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

  const onElectricQueue = electricQueue.some((t) => t.slug === currentTrack.slug);
  const playingElectric = isPlaying && onElectricQueue;

  return (
    <div className="relative min-h-screen bg-[var(--a-bg)]">
      <VintageFloralScrollCanvas />

      {/* HERO */}
      <section className={`${wrap} pt-28 pb-14 sm:pt-36 sm:pb-20`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-[440px] overflow-hidden rounded-2xl border border-[#773219]/20 bg-[#F4EFE4] shadow-[0_24px_60px_-20px_rgba(119,50,25,0.32)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ELECTRIC_ALBUM_META.coverSrc}
                alt="Semi & Cubby — Electric vintage vinyl sleeve cover with stacked retro typography and California poppies"
                width={1000}
                height={1000}
                fetchPriority="high"
                decoding="async"
                className="w-full aspect-square object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <p className="font-code text-[13px] font-semibold uppercase tracking-[0.2em] text-[#CE6023]">
              Semi &amp; Cubby · I/O Deluxe Exclusive · {NUMBERED_COUNT} Songs
              {BONUS_COUNT > 0 ? ' + Bonus' : ''}
            </p>
            <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight text-[var(--a-ink)]">
              Electric
            </h1>
            <p className="font-serif italic text-xl sm:text-2xl leading-relaxed text-[#773219]">
              {ELECTRIC_ALBUM_META.subtitle}
            </p>
            <p className="text-[16px] leading-relaxed text-[var(--a-ink)]/85 max-w-[58ch]">
              {ELECTRIC_ALBUM_META.intro}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {access.unlocked && access.token ? (
                <button
                  type="button"
                  data-testid="electric-play-all-btn"
                  onClick={() => {
                    if (playingElectric) {
                      pauseAudio();
                    } else if (hasStarted && onElectricQueue) {
                      togglePlay();
                    } else {
                      playStreamQueue(electricQueue, 'persist', 0);
                    }
                  }}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#CE6023] hover:bg-[#773219] px-7 text-[15px] font-semibold text-white transition-colors shadow-sm"
                >
                  {playingElectric ? (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      <span>Pause Electric</span>
                    </>
                  ) : (
                    <>
                      <Disc3 className="h-4 w-4" aria-hidden="true" />
                      <span>Play All {ELECTRIC_TRACKS.length} Tracks</span>
                    </>
                  )}
                </button>
              ) : (
                <a
                  href="#electric-gate"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#773219] hover:bg-[#CE6023] px-7 text-[15px] font-semibold text-[#FAF6EB] transition-colors"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Unlock with I/O Deluxe Edition</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* DELUXE GATE (if not unlocked yet) */}
      {!access.checking && !access.unlocked && (
        <section id="electric-gate" className={`${wrap} pb-14 scroll-mt-24`}>
          <PersistAccessGate access={access} />
        </section>
      )}

      {/* TRACKLIST & 1960s/70s PORTRAIT GALLERY */}
      <section className={`${wrap} pb-28 space-y-8`}>
        <div className="border-t border-[var(--a-rule)] pt-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-code text-[13px] font-semibold uppercase tracking-[0.2em] text-[#CE6023]">
              Side A &amp; Side B · Kodachrome Sessions
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--a-ink)]">
              The {NUMBERED_WORD} Songs{BONUS_COUNT > 0 ? ' & a Bonus Take' : ''}
            </h2>
          </div>
          <p className="text-[14px] text-[var(--a-muted)]">
            {access.unlocked
              ? 'Unlocked via your I/O Deluxe Edition pass · Stream-only'
              : 'Gated behind I/O Deluxe Edition'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {ELECTRIC_TRACKS.map((track, idx) => {
            const isThisPlaying = currentTrack.slug === track.slug && isPlaying;
            return (
              <article
                key={track.slug}
                data-testid={`electric-card-${track.slug}`}
                className="group overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] flex flex-col justify-between shadow-sm"
              >
                <div>
                  <Link href={`/electric/${track.slug}`} className="block overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={track.photoSrc}
                      alt={track.photoAlt}
                      width={900}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                      className="w-full aspect-[4/5] object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="p-6 space-y-2.5">
                    <p className="font-code text-[13px] font-semibold uppercase tracking-[0.14em] text-[#CE6023]">
                      {track.moodLabel} · {track.duration}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--a-ink)]">
                      <Link href={`/electric/${track.slug}`} className="no-underline hover:text-[#CE6023] transition-colors">
                        {track.number} · {track.title}
                      </Link>
                    </h3>
                    <p className="font-serif italic text-[17px] leading-relaxed text-[var(--a-ink)]/80">
                      {track.tagline}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-wrap items-center justify-between gap-3">
                  {access.unlocked && access.token ? (
                    <button
                      type="button"
                      data-testid={`electric-play-${track.slug}`}
                      onClick={() => playStreamQueue(electricQueue, 'persist', idx)}
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[var(--a-ink)] hover:bg-[#CE6023] px-5 text-[14px] font-semibold text-[var(--a-surface)] hover:text-white transition-colors"
                    >
                      {isThisPlaying ? (
                        <>
                          <Pause className="h-4 w-4" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <a
                      href="#electric-gate"
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--a-rule)] px-4 text-[13px] font-semibold text-[var(--a-muted)] hover:border-[var(--a-ink)] hover:text-[var(--a-ink)] transition-colors"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Deluxe Only</span>
                    </a>
                  )}

                  <Link
                    href={`/electric/${track.slug}`}
                    className="min-h-[44px] inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#773219] hover:text-[#CE6023] no-underline transition-colors"
                  >
                    <span>Open song</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
