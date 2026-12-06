'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Loader2, Mail, Pause, Play, Sparkles } from 'lucide-react';
import VintageFloralScrollCanvas from '@/art/VintageFloralScrollCanvas';
import { useAudioPlayer } from '@/context/AudioPlayerContext';
import { ELECTRIC_ALBUM_META, ELECTRIC_TRACKS } from '@/data/electric-songs';

const wrap =
  'relative z-10 mx-auto max-w-[1280px] pl-[max(1.25rem,env(safe-area-inset-left,0px))] pr-[max(1.25rem,env(safe-area-inset-right,0px))] sm:px-8 lg:px-12';

const BONUS_COUNT = ELECTRIC_TRACKS.filter((t) => t.number === 'Bonus').length;
const NUMBERED_COUNT = ELECTRIC_TRACKS.length - BONUS_COUNT;
const COUNT_WORDS = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
];
const NUMBERED_WORD = COUNT_WORDS[NUMBERED_COUNT] ?? String(NUMBERED_COUNT);

export default function ElectricIndexClient() {
  const { currentTrack, isPlaying, playCustomTrack } = useAudioPlayer();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRequestAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setStatus('submitting');
    setErrorMsg(null);
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleaned,
          source: 'electric-early-access',
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || 'Unable to submit right now.');
      }
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit right now.');
    }
  };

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
              Semi &amp; Cubby · Visual Preview · In Workshop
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

            {/* Request Early Access form for I/O superfans */}
            <div
              id="request-access"
              className="mt-4 rounded-2xl border border-[#773219]/20 bg-[var(--a-surface)] p-5 space-y-3 max-w-[560px]"
            >
              <p className="font-code text-[13px] font-semibold uppercase tracking-[0.14em] text-[#CE6023] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>I/O Superfan Early Access</span>
              </p>
              <p className="text-[14px] leading-relaxed text-[var(--a-ink)]/85">
                <em>Electric</em> is still being workshopped in the studio. Explore the visual
                preview below, and leave your email if you’d like to request early listening access
                when the mixes are ready.
              </p>

              {status === 'done' ? (
                <p
                  data-testid="electric-access-confirmed"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-800/10 border border-emerald-800/25 px-4 py-3 text-[14px] font-semibold text-emerald-900"
                >
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Request received for {email.trim()} — we’ll reach out when Electric opens.</span>
                </p>
              ) : (
                <form onSubmit={handleRequestAccess} className="flex flex-col sm:flex-row gap-2.5">
                  <label htmlFor="electric-access-email" className="sr-only">
                    Your email address
                  </label>
                  <input
                    id="electric-access-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-[48px] flex-1 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-[15px] text-[var(--a-ink)] placeholder:text-[var(--a-muted)] focus:border-[#CE6023] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    data-testid="electric-request-access-btn"
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#CE6023] hover:bg-[#773219] px-6 text-[14px] font-semibold text-white transition-colors disabled:opacity-70 shrink-0"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Sending…</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        <span>Request Early Access</span>
                      </>
                    )}
                  </button>
                </form>
              )}
              {errorMsg && <p className="text-[13px] font-medium text-red-700">{errorMsg}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* TRACKLIST & 1960s/70s PORTRAIT GALLERY (VISUAL PREVIEW ONLY) */}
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
            Visual preview · Audio in workshop
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {ELECTRIC_TRACKS.map((track) => (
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
                    {track.moodLabel}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--a-ink)]">
                    <Link
                      href={`/electric/${track.slug}`}
                      className="no-underline hover:text-[#CE6023] transition-colors"
                    >
                      {track.number} · {track.title}
                    </Link>
                  </h3>
                  <p className="font-serif italic text-[17px] leading-relaxed text-[var(--a-ink)]/80">
                    {track.tagline}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  data-testid={`electric-preview-${track.slug}`}
                  onClick={() =>
                    playCustomTrack({
                      number: track.number,
                      slug: `preview-electric-${track.slug}`,
                      title: `${track.title} (25s Preview)`,
                      subtitle: 'Electric · 25s Workshop Preview',
                      duration: '00:25',
                      mp3Src: `/api/preview/electric/${track.slug}`,
                      href: `/electric/${track.slug}`,
                      album: 'Electric',
                      artworkSrc: ELECTRIC_ALBUM_META.coverSrc,
                    })
                  }
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[var(--a-ink)] hover:bg-[#CE6023] px-5 text-[14px] font-semibold text-[var(--a-surface)] hover:text-white transition-colors"
                >
                  {isPlaying && currentTrack.slug === `preview-electric-${track.slug}` ? (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      <span>Pause Preview</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
                      <span>25s Preview</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/electric/${track.slug}`}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#773219] hover:text-[#CE6023] no-underline transition-colors"
                >
                  <span>Read notes</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
