'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail } from 'lucide-react';
import VintageFloralScrollCanvas from '@/art/VintageFloralScrollCanvas';
import type { ElectricTrack } from '@/data/electric-songs';

const wrap =
  'relative z-10 mx-auto max-w-[1040px] pl-[max(1.25rem,env(safe-area-inset-left,0px))] pr-[max(1.25rem,env(safe-area-inset-right,0px))] sm:px-8 lg:px-12';

export default function ElectricTrackClient({
  track,
}: {
  track: ElectricTrack;
  prevTrack?: ElectricTrack;
  nextTrack?: ElectricTrack;
}) {
  return (
    <div className="relative min-h-screen bg-[var(--a-bg)]">
      <VintageFloralScrollCanvas />

      <article className={`${wrap} pt-28 pb-28 space-y-10`}>
        <div>
          <Link
            href="/electric"
            className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-[#773219] hover:text-[#CE6023] no-underline transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Electric</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#773219]/20 bg-[var(--a-surface)] shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={track.photoSrc}
                alt={track.photoAlt}
                width={900}
                height={1200}
                fetchPriority="high"
                decoding="async"
                className="w-full aspect-[4/5] object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <p className="font-code text-[13px] font-semibold uppercase tracking-[0.18em] text-[#CE6023]">
              Semi &amp; Cubby · Electric · {track.moodLabel}
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[var(--a-ink)]">
              {track.number} · {track.title}
            </h1>
            <p className="font-serif italic text-xl leading-relaxed text-[#773219]">
              {track.tagline}
            </p>

            <div className="pt-2">
              <Link
                href="/electric#request-access"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#CE6023] hover:bg-[#773219] px-6 text-[15px] font-semibold text-white no-underline transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>In Workshop · Request Early Access</span>
              </Link>
            </div>

            <div className="pt-4 border-t border-[var(--a-rule)] space-y-4">
              {track.story.map((para, idx) => (
                <p key={idx} className="text-[16px] leading-relaxed text-[var(--a-ink)]/85">
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
