'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Disc3, Pause, Play } from 'lucide-react';
import { useAudioPlayer, type DockTrack } from '@/context/AudioPlayerContext';
import { PERSIST_ALBUM_META, PERSIST_AUDIO_MANIFEST, PERSIST_TRACKS } from '@/data/persist-songs';
import { AUDIO_MASTER_REV } from '@/data/audio-manifest';

export default function PersistAllClient() {
  const { currentTrack, isPlaying, hasStarted, playStreamQueue, pauseAudio, togglePlay } =
    useAudioPlayer();
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  const tracks: DockTrack[] = useMemo(() => {
    return PERSIST_TRACKS.map((t) => {
      const vaultFile = PERSIST_AUDIO_MANIFEST[t.slug]?.vaultFile;
      return {
        number: t.number,
        slug: t.slug,
        title: t.title,
        subtitle: `Persist · ${t.zoneLabel}`,
        duration: t.duration,
        mp3Src: `/persist-vault/${vaultFile}?v=${AUDIO_MASTER_REV}`,
        href: '/persist/all',
        album: 'Persist',
        artworkSrc: PERSIST_ALBUM_META.coverSrc,
      };
    });
  }, []);

  const onPersistQueue = tracks.some((t) => t.slug === currentTrack.slug);
  const isPlayingPersist = isPlaying && onPersistQueue;

  return (
    <section className="mx-auto max-w-[920px] px-5 sm:px-8 pt-28 pb-32 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 border-b border-[var(--a-rule)] pb-6">
        <div className="space-y-2 max-w-[54ch]">
          <p className="font-code text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--a-accent-text)]">
            Semi (; - ]) · Album II · Direct Access
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[var(--a-ink)]">
            Persist
          </h1>
          <p className="text-[15px] leading-relaxed text-[var(--a-ink)]/80">
            All 14 tracks, unrestricted direct streaming.
          </p>
        </div>

        <button
          type="button"
          data-testid="persist-all-play-btn"
          onClick={() => {
            if (isPlayingPersist) {
              pauseAudio();
            } else if (hasStarted && onPersistQueue) {
              togglePlay();
            } else {
              playStreamQueue(tracks, 'persist', 0);
            }
          }}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[var(--a-accent-fill)] hover:bg-[var(--a-ink)] px-6 text-[15px] font-semibold text-white transition-colors shrink-0"
        >
          {isPlayingPersist ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Disc3 className="h-4 w-4" aria-hidden="true" />
              <span>Play All 14 Tracks</span>
            </>
          )}
        </button>
      </div>

      <div className="divide-y divide-[var(--a-rule)] rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)] overflow-hidden">
        {tracks.map((track, idx) => {
          const isThisPlaying = currentTrack.slug === track.slug && isPlaying;
          const isExpanded = expandedSlug === track.slug;
          const fullTrack = PERSIST_TRACKS[idx];

          return (
            <div key={track.slug} className="p-4 sm:px-6 sm:py-4">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  data-testid={`persist-all-track-${track.slug}`}
                  onClick={() => playStreamQueue(tracks, 'persist', idx)}
                  className="min-h-[44px] flex items-center gap-3.5 text-left flex-1 min-w-0"
                >
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isThisPlaying
                        ? 'bg-[var(--a-accent-fill)] text-white'
                        : 'bg-[var(--a-ink)] text-[var(--a-surface)]'
                    }`}
                  >
                    {isThisPlaying ? (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[17px] sm:text-[19px] font-bold text-[var(--a-ink)] truncate">
                      {track.number} · {track.title}
                    </span>
                    <span className="block font-code text-[13px] text-[var(--a-muted)]">
                      {track.duration} · {fullTrack?.zoneLabel}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setExpandedSlug(isExpanded ? null : track.slug)}
                  aria-expanded={isExpanded}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-[var(--a-rule)] px-4 text-[13px] font-semibold text-[var(--a-ink)] hover:border-[var(--a-ink)] transition-colors shrink-0"
                >
                  <span>{isExpanded ? 'Hide' : 'Lyrics'}</span>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {isExpanded && fullTrack && (
                <div
                  data-no-translate="true"
                  className="mt-4 border-t border-[var(--a-rule)] pt-4 font-serif text-[17px] leading-[1.7] text-[var(--a-ink)] space-y-1"
                >
                  {fullTrack.lyrics.split('\n').map((line, lIdx) =>
                    line.trim() ? (
                      <p key={lIdx}>{line}</p>
                    ) : (
                      <div key={lIdx} className="h-3" aria-hidden="true" />
                    )
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
