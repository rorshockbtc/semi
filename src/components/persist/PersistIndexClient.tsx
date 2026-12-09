'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { m } from 'framer-motion';
import { ArrowRight, BookOpen, CheckCircle2, Lock, Pause, Play } from 'lucide-react';
import { useAmbientMotion } from '@/context/AmbientMotionContext';
import { useAudioPlayer } from '@/context/AudioPlayerContext';
import PersistAccessGate from '@/components/persist/PersistAccessGate';
import PersistPhysicsScrollBand from '@/components/persist/PersistPhysicsScrollBand';
import ProperTimeClocks from '@/components/persist/ProperTimeClocks';
import ResonanceDeckMap from '@/components/persist/ResonanceDeckMap';
import ResonanceSpineVisualizer from '@/components/persist/ResonanceSpineVisualizer';
import YouTubePlayer from '@/components/YouTubePlayer';
import { usePersistAccess } from '@/components/persist/usePersistAccess';
import PersistUpdatesSignup from '@/components/persist/PersistUpdatesSignup';
import { PERSIST_CHAPTERS } from '@/data/persist-chapters';
import {
  PERSIST_ALBUM_META,
  PERSIST_TRACKS,
  RESONANCE_ZONES,
  type ResonanceZoneId,
} from '@/data/persist-songs';

const wrap =
  'relative z-10 mx-auto max-w-[1400px] pl-[max(1.25rem,env(safe-area-inset-left,0px))] pr-[max(1.25rem,env(safe-area-inset-right,0px))] sm:px-8 lg:px-12';

export default function PersistIndexClient() {
  const { motionActive } = useAmbientMotion();
  const access = usePersistAccess();
  const { currentTrack, queueAlbum, isPlaying, playPersistAll, playPersistTrack, playCustomTrack } =
    useAudioPlayer();
  const [zone, setZone] = useState<ResonanceZoneId>('slow-country');

  const zoneSpec = RESONANCE_ZONES.find((z) => z.id === zone) ?? RESONANCE_ZONES[0];
  const mainTracks = PERSIST_TRACKS.filter((t) => !t.isBonus);
  const bonusTracks = PERSIST_TRACKS.filter((t) => t.isBonus);
  const persistPlaying = queueAlbum === 'persist' && isPlaying;

  const fade = (delay = 0) => ({
    initial: motionActive ? { opacity: 0, y: 18 } : false,
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-x-clip bg-transparent pt-28 pb-16 sm:pt-40 sm:pb-24">
        <div className={`${wrap} grid gap-10 lg:grid-cols-12 lg:items-end`}>
          <m.div {...fade()} className="lg:col-span-7 min-w-0">
            <p className="font-code text-[13px] font-semibold uppercase tracking-[0.2em] text-[var(--a-accent-text)]">
              {PERSIST_ALBUM_META.statusLabel} · Companion to the novel
            </p>
            <h1 className="mt-4 font-display font-bold leading-[0.98] tracking-[-0.03em] text-[clamp(3rem,1.8rem+6vw,7rem)] text-[var(--a-ink)]">
              Persist
            </h1>
            <p className="mt-4 font-serif italic text-[clamp(1.4rem,1rem+1.6vw,2.25rem)] leading-snug text-[var(--a-ink)]">
              Same sky, different clocks.
            </p>
            <p className="mt-6 max-w-[60ch] border-l-2 border-[var(--a-accent)] pl-4 sm:pl-5 text-[17px] sm:text-lg leading-relaxed text-[var(--a-ink)]/85">
              Semi’s second album is set inside the world of Cubby’s speculative-fiction novel{' '}
              <em>Persist</em>. It keeps the acoustic porch-light warmth of{' '}
              <em>I/O</em>—fingerpicked guitar, close breath, honest
              harmony—and braids it with deep-space electronics for a story about loving people who
              live on a different clock than you do.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {access.checking ? (
                <span className="font-code text-[13px] text-[var(--a-muted)]">Checking your listening pass…</span>
              ) : access.unlocked && access.token ? (
                <>
                  <button
                    type="button"
                    onClick={() => playPersistAll(access.token!)}
                    data-testid="persist-play-all-btn"
                    className="inline-flex min-h-[52px] items-center gap-3 rounded-full bg-[var(--a-accent-fill)] pl-2 pr-6 text-[16px] font-semibold text-white transition-colors hover:bg-[var(--a-ink)]"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                      {persistPlaying ? (
                        <Pause className="h-4 w-4" fill="currentColor" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4 translate-x-[1px]" fill="currentColor" aria-hidden="true" />
                      )}
                    </span>
                    {persistPlaying ? `Pause “${currentTrack.title}”` : 'Play album in order'}
                  </button>
                  <span className="inline-flex items-center gap-2 text-[14px] text-[var(--a-muted)]">
                    <CheckCircle2 className="h-4 w-4 text-[var(--a-accent-text)]" aria-hidden="true" />
                    Listening as {access.email ?? 'a Deluxe owner'}
                  </span>
                </>
              ) : (
                <a
                  href="#listen"
                  className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[var(--a-accent-fill)] px-6 text-[16px] font-semibold text-white no-underline transition-colors hover:bg-[var(--a-ink)]"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" /> Unlock the listening room
                </a>
              )}
              <a
                href="#world-of-persist"
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-5 text-[15px] font-semibold text-[var(--a-ink)] no-underline transition-colors hover:border-[var(--a-ink)]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" /> Read the story of Resonance
              </a>
              <a
                href="#read"
                className="inline-flex min-h-[52px] items-center gap-2 px-2 text-[15px] font-semibold text-[var(--a-ink)] underline-offset-4 hover:underline"
              >
                Read a chapter <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </m.div>

          <m.div {...fade(0.1)} className="lg:col-span-5 min-w-0">
            <div className="overflow-hidden rounded-[10px] shadow-[0_40px_80px_-40px_rgba(17,24,39,0.45)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PERSIST_ALBUM_META.coverSrc}
                alt={PERSIST_ALBUM_META.coverAlt}
                className="aspect-square w-full object-cover"
              />
            </div>
          </m.div>
        </div>
      </section>

      {/* STORY PROLOGUE: LIFE ABOARD RESONANCE + PROPER TIME CLOCKS */}
      <section
        id="world-of-persist"
        className="scroll-mt-20 border-y border-[var(--a-rule)] bg-transparent py-16 sm:py-24"
      >
        <div className={`${wrap} space-y-14`}>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start rounded-2xl bg-[var(--a-bg)]/84 backdrop-blur-[2px] p-6 sm:p-8 border border-[var(--a-rule)]/70">
            <div className="lg:col-span-5 space-y-4">
              <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.22em] text-[var(--a-accent-text)]">
                The world of the novel · Resonance
              </p>
              <h2 className="font-display text-[clamp(2rem,1.4rem+2.8vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.02em] text-[var(--a-ink)]">
                A ship the length of Alaska, where time itself splits in three.
              </h2>
              <p className="font-serif italic text-[20px] leading-snug text-[var(--a-muted)]">
                Everyone aboard shares the same hull. Nobody shares the same clock.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-5 max-w-[66ch] text-[17px] sm:text-[18px] leading-[1.78] text-[var(--a-ink)]/95">
              <p>
                When Earth collapses, not every nation can build an ark.{' '}
                <strong className="font-semibold text-[var(--a-ink)]">Resonance</strong> is the
                United States generation ship—2,000 kilometers long, roughly the length of Alaska,
                held in a steep gravitational gradient just outside a supermassive black hole.
              </p>
              <p>
                Because the ship spans so far out from the event horizon, time fractures into three
                clocks. Down in <strong className="font-semibold text-[var(--a-ink)]">Slow Country</strong>{' '}
                (the Old Country), where random citizens live alongside humanity’s best physicists,
                artists, and minds, a few days stretch across months or years in{' '}
                <strong className="font-semibold text-[var(--a-ink)]">The Midship</strong> (settled
                by folks from the South and Southwest, where pockets oscillate erratically between
                Slow Country and Tip speed—never faster than The Tip) and years to decades at{' '}
                <strong className="font-semibold text-[var(--a-ink)]">The Tip</strong> (major
                metropolitan areas, physically the fastest-clocked frontier aboard the ship).
              </p>
              <p>
                Built as a 600-page braided narrative, the novel{' '}
                <em>Persist</em> flashes back between pivotal moments in human history—Elijah and
                Hannah in 1992, Ana and her son Pyotr inventing the wheel in the ancient mud, and
                humanity boarding the shuttles—and the lived reality aboard{' '}
                <em>Resonance</em>, where Old Country physicists run long-horizon survival
                experiments fed by whole lifetimes of research racing down from The Tip.
              </p>
            </div>
          </div>

          {/* VISUAL TRIPTYCH OF RESONANCE */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                src: '/photos/persist/resonance-exterior.jpg',
                alt: 'The 2,000-kilometer generation ship Resonance suspended outside the luminous golden-amber accretion horizon of a supermassive black hole.',
                label: 'Resonance · 2,000 km Hull',
                caption: 'Held in orbit just outside the accretion horizon.',
              },
              {
                src: '/photos/persist/resonance-slow-country.jpg',
                alt: 'Inside Slow Country: wooden porches, warm amber tungsten streetlamps, and oak saplings beneath massive riveted hull ribs.',
                label: 'Slow Country · Lower Hull',
                caption: 'Where gravity stretches every second heavy and thick.',
              },
              {
                src: '/photos/persist/resonance-tip.jpg',
                alt: 'Inside The Tip observatory promenade: bright daylight glass and silver birch trees looking down the 2,000-kilometer spine.',
                label: 'The Tip · 2,000 km Up-Ship',
                caption: 'Where generations rise while Slow Country barely turns a page.',
              },
            ].map((plate, idx) => (
              <m.figure
                key={plate.src}
                initial={motionActive ? { opacity: 0, y: 20 } : false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-8% 0px' }}
                transition={{ duration: 0.7, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-2.5"
              >
                <div className="overflow-hidden rounded-[8px] border border-[var(--a-rule)] bg-[var(--a-well)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={plate.src}
                    alt={plate.alt}
                    loading="lazy"
                    className="aspect-video w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="space-y-0.5">
                  <p className="font-code text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--a-accent-text)]">
                    {plate.label}
                  </p>
                  <p className="font-serif italic text-[15px] text-[var(--a-muted)]">
                    {plate.caption}
                  </p>
                </figcaption>
              </m.figure>
            ))}
          </div>

          {/* PERSIST PROMO TRAILER */}
          <div className="grid gap-8 border-t border-[var(--a-rule)] pt-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-3">
              <p className="font-code text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--a-accent-text)]">
                Official Promo · Aboard Resonance
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-[var(--a-ink)]">
                Watch the <em>Persist</em> trailer.
              </h3>
              <p className="text-[16px] leading-relaxed text-[var(--a-ink)]/85">
                A first glimpse inside the hull—porch-light guitar, curved starlight, and a ship where every deck keeps a different clock.
              </p>
            </div>
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[var(--a-rule)] bg-[#14110f] shadow-[0_24px_60px_-24px_rgba(17,24,39,0.28)]">
                <YouTubePlayer
                  youtubeId="09Tiwi2baTo"
                  title="Persist — Album Promo"
                  posterSrc="/photos/persist/persist-album-cover.jpg"
                  iframeTestId="persist-page-trailer-iframe"
                />
              </div>
            </div>
          </div>

          {/* DECK-BY-DECK SHIP MAP (SPOILER-FREE) */}
          <div className="border-t border-[var(--a-rule)] pt-10">
            <ResonanceDeckMap
              activeZone={zone}
              onSelectZone={setZone}
              tracks={mainTracks}
            />
          </div>

          {/* LIVE PROPER-TIME CLOCKS — now earned by the story above */}
          <div className="space-y-4 border-t border-[var(--a-rule)] pt-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-code text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--a-accent-text)]">
                  Live Proper-Time Divergence · Since you opened this page
                </p>
                <p className="mt-1 text-[15px] text-[var(--a-muted)]">
                  Slow Country ticks in real seconds. The Midship jumps across doorways. The Tip
                  burns through days while you read a single paragraph.
                </p>
              </div>
            </div>
            <ResonanceSpineVisualizer activeZone={zone} onSelectZone={setZone} />
            <ProperTimeClocks />
          </div>

          {/* INTERACTIVE THREE ZONES EXPLORER */}
          <div className="grid gap-8 border-t border-[var(--a-rule)] pt-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4 space-y-3">
              <p className="font-code text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--a-accent-text)]">
                Explore the three zones
              </p>
              <div role="tablist" aria-label="Zones of Resonance" className="flex flex-wrap gap-2">
                {RESONANCE_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    role="tab"
                    aria-selected={z.id === zone}
                    onClick={() => setZone(z.id)}
                    className={`min-h-[44px] rounded-full px-5 text-[14px] font-semibold transition-colors ${
                      z.id === zone
                        ? 'bg-[var(--a-ink)] text-[var(--a-surface)]'
                        : 'border border-[var(--a-rule)] bg-[var(--a-well)] text-[var(--a-ink)] hover:border-[var(--a-ink)]'
                    }`}
                  >
                    {z.shortName}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-8 border-l-2 border-[var(--a-accent)] pl-5 space-y-3">
              <div>
                <h3 className="font-display text-2xl font-bold text-[var(--a-ink)]">{zoneSpec.name}</h3>
                <p className="mt-1 font-code text-[13px] text-[var(--a-muted)]">
                  {zoneSpec.hullPosition} · {zoneSpec.clockRate}
                </p>
              </div>
              <p className="text-[17px] leading-[1.75] text-[var(--a-ink)]/90">{zoneSpec.physics}</p>
              <p className="font-serif italic text-[18px] leading-relaxed text-[var(--a-ink)]">
                {zoneSpec.humanExperience}
              </p>
            </div>
          </div>

          {/* SCROLL-DRIVEN RELATIVISTIC PHYSICS BAND (REAL EQUATIONS + DIAGRAMS) */}
          <PersistPhysicsScrollBand />
        </div>
      </section>

      {/* READ FROM THE NOVEL + WORK IN PROGRESS */}
      <section id="read" data-testid="persist-read-section" className="scroll-mt-24 bg-transparent pt-16 sm:pt-24">
        <div className={`${wrap} space-y-10`}>
          <div className="rounded-2xl border border-[var(--a-rule)]/70 bg-[var(--a-bg)]/88 backdrop-blur-[2px] p-6 sm:p-8">
            <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.22em] text-[var(--a-accent-text)]">
              Read from the novel
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.85rem,1.3rem+2.5vw,3rem)] font-bold leading-[1.06] tracking-[-0.02em] text-[var(--a-ink)]">
              Read “Circle” from the novel.
            </h2>
            <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-[var(--a-ink)]/90">
              The songs hit deeper once you know the world. Read the complete chapter behind{' '}
              <em>Circle</em> below—a second chapter from aboard <em>Resonance</em> will be added
              soon.
            </p>
            <ul className="mt-8 grid gap-4">
              {PERSIST_CHAPTERS.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/persist/read/${c.slug}`}
                    data-testid={`persist-read-${c.slug}`}
                    className="group flex h-full flex-col rounded-xl border border-[var(--a-rule)] bg-[var(--a-surface)] p-5 no-underline transition-colors hover:border-[var(--a-ink)]"
                  >
                    <span className="font-code text-[13px] uppercase tracking-[0.16em] text-[var(--a-accent-text)]">
                      {c.label} · {c.readingMinutes} min
                    </span>
                    <span className="mt-2 font-display text-[26px] font-bold leading-tight text-[var(--a-ink)]">
                      {c.title}
                    </span>
                    <span className="mt-1 font-code text-[13px] text-[var(--a-muted)]">{c.era}</span>
                    <span className="mt-3 flex-1 text-[16px] leading-relaxed text-[var(--a-ink)]/85">{c.dek}</span>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--a-ink)]">
                      <BookOpen className="h-4 w-4" aria-hidden="true" /> Read the chapter
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <PersistUpdatesSignup />
        </div>
      </section>

      {/* GATE */}
      {!access.checking && !access.unlocked && (
        <section id="listen" className="scroll-mt-24 bg-transparent pt-16 sm:pt-24">
          <div className={wrap}>
            <PersistAccessGate access={access} />
          </div>
        </section>
      )}

      {/* TRACKLIST */}
      <section className="bg-transparent py-16 sm:py-24">
        <div className={wrap}>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--a-rule)] pb-5">
            <div>
              <p className="font-sans text-[13px] font-semibold uppercase tracking-[0.22em] text-[var(--a-accent-text)]">
                Songs &amp; stories
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.85rem,1.3rem+2.5vw,3rem)] font-bold leading-[1.06] tracking-[-0.02em] text-[var(--a-ink)]">
                {mainTracks.length} main tracks finished
              </h2>
            </div>
            <p className="font-code text-[13px] text-[var(--a-muted)]">
              Plus {bonusTracks.length} bonus takes · {PERSIST_TRACKS.length} tracks total
            </p>
          </div>

          <ol className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {mainTracks.map((t, i) => {
              const isCurrent = queueAlbum === 'persist' && currentTrack.slug === t.slug;
              const isThisPlaying = isCurrent && isPlaying;
              return (
                <m.li
                  key={t.slug}
                  initial={motionActive ? { opacity: 0, y: 20 } : false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-8% 0px' }}
                  transition={{ duration: 0.7, delay: (i % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="group block">
                    <Link
                      href={`/persist/${t.slug}`}
                      data-testid={`persist-track-card-${t.slug}`}
                      className="block no-underline"
                    >
                      <div className="overflow-hidden rounded-[8px] border border-[var(--a-rule)] bg-[var(--a-surface)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={t.artworkSrc}
                          alt={t.artworkAlt}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="mt-4 flex items-baseline gap-3">
                        <span className="font-code text-[13px] text-[var(--a-accent-text)]">{t.number}</span>
                        <h3 className="font-display text-[24px] font-bold leading-tight text-[var(--a-ink)]">{t.title}</h3>
                      </div>
                      <p className="mt-1 font-code text-[13px] text-[var(--a-muted)]">
                        {t.zoneLabel} · {t.duration}
                      </p>
                      <p className="mt-3 font-serif italic text-[17px] leading-snug text-[var(--a-ink)]/85">{t.summary}</p>
                    </Link>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      {access.unlocked && access.token ? (
                        <button
                          type="button"
                          onClick={() => playPersistTrack(t.slug, access.token!)}
                          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors ${
                            isThisPlaying
                              ? 'bg-[var(--a-ink)] text-[var(--a-surface)]'
                              : 'bg-[var(--a-accent-fill)] text-white hover:bg-[var(--a-ink)]'
                          }`}
                        >
                          {isThisPlaying ? (
                            <Pause className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                          ) : (
                            <Play className="h-3.5 w-3.5 translate-x-[1px]" fill="currentColor" aria-hidden="true" />
                          )}
                          <span>{isThisPlaying ? 'Playing' : 'Play'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          data-testid={`persist-preview-${t.slug}`}
                          onClick={() =>
                            playCustomTrack({
                              number: t.number,
                              slug: `preview-persist-${t.slug}`,
                              title: `${t.title} (25s Preview)`,
                              subtitle: 'Persist · 25s Preview · Unlock with I/O Deluxe',
                              duration: '00:25',
                              mp3Src: `/api/preview/persist/${t.slug}`,
                              href: `/persist/${t.slug}`,
                              album: 'Persist',
                              artworkSrc: PERSIST_ALBUM_META.coverSrc,
                            })
                          }
                          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors ${
                            isPlaying && currentTrack.slug === `preview-persist-${t.slug}`
                              ? 'bg-[var(--a-ink)] text-[var(--a-surface)]'
                              : 'border border-[var(--a-rule)] bg-[var(--a-surface)] text-[var(--a-ink)] hover:border-[var(--a-accent-fill)] hover:text-[var(--a-accent-text)]'
                          }`}
                        >
                          {isPlaying && currentTrack.slug === `preview-persist-${t.slug}` ? (
                            <Pause className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                          ) : (
                            <Play className="h-3.5 w-3.5 translate-x-[1px]" fill="currentColor" aria-hidden="true" />
                          )}
                          <span>
                            {isPlaying && currentTrack.slug === `preview-persist-${t.slug}`
                              ? 'Pause Preview'
                              : '25s Preview'}
                          </span>
                        </button>
                      )}
                      <Link
                        href={`/persist/${t.slug}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-[var(--a-ink)] no-underline hover:underline underline-offset-4"
                      >
                        Story, chords &amp; lyrics <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </m.li>
              );
            })}
          </ol>

          {bonusTracks.length > 0 && (
            <div className="mt-16 border-t border-[var(--a-rule)] pt-8">
              <p className="font-code text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--a-accent-text)]">
                Deluxe bonus takes
              </p>
              <ul className="mt-4 divide-y divide-[var(--a-rule)]">
                {bonusTracks.map((t) => {
                  const isCurrent = queueAlbum === 'persist' && currentTrack.slug === t.slug;
                  const isThisPlaying = isCurrent && isPlaying;
                  const isPreviewPlaying =
                    isPlaying && currentTrack.slug === `preview-persist-${t.slug}`;
                  return (
                    <li key={t.slug} className="flex flex-wrap items-center justify-between gap-4 py-4">
                      <Link href={`/persist/${t.slug}`} className="flex items-baseline gap-3 no-underline">
                        <span className="font-code text-[13px] text-[var(--a-accent-text)]">{t.number}</span>
                        <span className="font-display text-[19px] font-bold text-[var(--a-ink)] hover:underline underline-offset-4">
                          {t.title}
                        </span>
                      </Link>
                      <div className="flex items-center gap-3">
                        {access.unlocked && access.token ? (
                          <button
                            type="button"
                            onClick={() => playPersistTrack(t.slug, access.token!)}
                            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors ${
                              isThisPlaying
                                ? 'bg-[var(--a-ink)] text-[var(--a-surface)]'
                                : 'border border-[var(--a-rule)] bg-[var(--a-surface)] text-[var(--a-ink)] hover:border-[var(--a-ink)]'
                            }`}
                          >
                            {isThisPlaying ? (
                              <Pause className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                            ) : (
                              <Play className="h-3.5 w-3.5 translate-x-[1px]" fill="currentColor" aria-hidden="true" />
                            )}
                            <span>{isThisPlaying ? 'Playing' : 'Play'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              playCustomTrack({
                                number: t.number,
                                slug: `preview-persist-${t.slug}`,
                                title: `${t.title} (25s Preview)`,
                                subtitle: 'Persist · 25s Preview · Unlock with I/O Deluxe',
                                duration: '00:25',
                                mp3Src: `/api/preview/persist/${t.slug}`,
                                href: `/persist/${t.slug}`,
                                album: 'Persist',
                                artworkSrc: PERSIST_ALBUM_META.coverSrc,
                              })
                            }
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--a-rule)] bg-[var(--a-surface)] px-4 text-[14px] font-semibold text-[var(--a-ink)] hover:border-[var(--a-ink)] transition-colors"
                          >
                            {isPreviewPlaying ? (
                              <Pause className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                            ) : (
                              <Play className="h-3.5 w-3.5 translate-x-[1px]" fill="currentColor" aria-hidden="true" />
                            )}
                            <span>{isPreviewPlaying ? 'Pause' : '25s Preview'}</span>
                          </button>
                        )}
                        <Link
                          href={`/persist/${t.slug}`}
                          className="inline-flex min-h-[44px] items-center gap-2 font-code text-[13px] text-[var(--a-muted)] no-underline hover:text-[var(--a-ink)]"
                        >
                          {t.duration}
                          <ArrowRight className="h-4 w-4 text-[var(--a-ink)]" aria-hidden="true" />
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
