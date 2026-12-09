'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Clock, Compass, Sparkles } from 'lucide-react';
import type { PersistTrack, ResonanceZoneId } from '@/data/persist-songs';

interface DeckBlueprint {
  id: ResonanceZoneId;
  code: string;
  name: string;
  elevation: string;
  clockBadge: string;
  gravityBar: string;
  atmosphere: string;
  architecture: string;
  sensoryNote: string;
  accentHex: string;
}

const DECK_BLUEPRINTS: DeckBlueprint[] = [
  {
    id: 'tip',
    code: 'DECK 03 · UPPER SPINE',
    name: 'The Tip',
    elevation: '2,000 km up-ship',
    clockBadge: 'Fastest · Years–Decades / day',
    gravityBar: 'w-[18%]',
    atmosphere: 'Crisp daylight glass, brisk footsteps, coffee cooling fast on lab tables.',
    architecture:
      'Floor-to-ceiling observatory promenades, silver birch trees in stone planters, rapid-cycle research bays, and shuttle docks looking down the luminous spine.',
    sensoryNote:
      'Life moves in bright, urgent seasons—whole generations run survival experiments and leave their notebooks behind for the decks below.',
    accentHex: '#344E7A',
  },
  {
    id: 'midship',
    code: 'DECK 02 · THE SEAM (10 KM WIDE)',
    name: 'The Midship',
    elevation: '900 km mid-spine',
    clockBadge: 'Erratic · Oscillates 1× to Tip',
    gravityBar: 'w-[56%]',
    atmosphere: 'Cool fluorescent hum, scuffed steel decks, and painted yellow lines across the floor.',
    architecture:
      'Riveted industrial corridors, sliding pressure bulkheads, and marked temporal boundaries where pockets drift unevenly between slow and fast time.',
    sensoryNote:
      'Workers respect every painted line on the floor—and a rare few can spot a faint violet shimmer hanging in the air right where the clocks bend.',
    accentHex: '#A3285C',
  },
  {
    id: 'slow-country',
    code: 'DECK 01 · LOWER HULL',
    name: 'The Old Country (Slow Country)',
    elevation: '0 km · Horizon Anchor',
    clockBadge: 'Slowest · 1.0× Baseline',
    gravityBar: 'w-[96%]',
    atmosphere: 'Heavy amber tungsten streetlamps, warm timber porches, and slow acoustic air.',
    architecture:
      'Towering curved iron hull ribs arching above dirt lanes, oak saplings, tin mugs, and quiet archival rooms holding the long memory of Earth.',
    sensoryNote:
      'Closest to the black hole, gravity pulls every second thick and deliberate—one quiet week here stretches across a decade up-ship.',
    accentHex: '#B45309',
  },
];

/**
 * Spoiler-free interactive vertical Deck-by-Deck architectural map of Resonance.
 * Connects each hull tier to its clock gradient, visual atmosphere, and Persist tracks
 * without revealing novel plot twists.
 */
export default function ResonanceDeckMap({
  activeZone,
  onSelectZone,
  tracks,
}: {
  activeZone: ResonanceZoneId;
  onSelectZone: (zone: ResonanceZoneId) => void;
  tracks: PersistTrack[];
}) {
  const selected =
    DECK_BLUEPRINTS.find((d) => d.id === activeZone) ?? DECK_BLUEPRINTS[2];

  const deckTracks = tracks.filter((t) =>
    selected.id === 'slow-country'
      ? t.zone === 'slow-country' || t.slug === 'redshift'
      : t.zone === selected.id
  );

  return (
    <div
      data-testid="resonance-deck-map"
      className="rounded-2xl border border-[var(--a-rule)] bg-[var(--a-surface)]/92 backdrop-blur-[2px] overflow-hidden"
    >
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--a-rule)] px-5 py-4 sm:px-7">
        <div>
          <p className="font-code text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--a-accent-text)]">
            Architectural Cross-Section · Spoiler-Free
          </p>
          <h3 className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-[var(--a-ink)]">
            Deck-by-Deck Map of <em>Resonance</em>
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 font-code text-[13px] text-[var(--a-muted)]">
          <Compass className="h-4 w-4 text-[var(--a-accent-text)]" aria-hidden="true" />
          2,000 km vertical spine
        </span>
      </div>

      {/* Main Split: Left Vertical Schematic + Right Deck Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Vertical Ship Schematic */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[var(--a-rule)] p-5 sm:p-6">
          <p className="font-code text-[13px] uppercase tracking-[0.14em] text-[var(--a-muted)] mb-4">
            Select a deck along the hull
          </p>

          <div className="relative flex flex-col gap-3">
            {/* Vertical spine rail */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[19px] top-6 bottom-12 w-[2px] bg-gradient-to-b from-[#344E7A] via-[#A3285C] to-[#B45309] opacity-55"
            />

            {DECK_BLUEPRINTS.map((deck) => {
              const isSelected = deck.id === selected.id;
              return (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => onSelectZone(deck.id)}
                  aria-pressed={isSelected}
                  data-testid={`deck-map-btn-${deck.id}`}
                  className={`relative flex min-h-[72px] w-full items-start gap-3.5 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[var(--a-ink)] bg-[var(--a-well)]'
                      : 'border-[var(--a-rule)] bg-transparent hover:border-[var(--a-ink)]/50'
                  }`}
                >
                  {/* Node marker on spine */}
                  <span
                    aria-hidden="true"
                    className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2"
                    style={{
                      borderColor: deck.accentHex,
                      backgroundColor: isSelected ? deck.accentHex : 'var(--a-surface)',
                    }}
                  />

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-display text-[16px] font-bold text-[var(--a-ink)]">
                        {deck.name}
                      </span>
                      <span className="font-code text-[13px] text-[var(--a-muted)]">
                        {deck.elevation}
                      </span>
                    </span>
                    <span className="mt-1 block font-code text-[13px] text-[var(--a-accent-text)]">
                      {deck.clockBadge}
                    </span>
                    {/* Subtle painted-yellow seam stripe on Midship */}
                    {deck.id === 'midship' && (
                      <span
                        aria-hidden="true"
                        className="mt-2 block h-[3px] w-24 rounded-full bg-[#D97706]/80"
                      />
                    )}
                  </span>
                </button>
              );
            })}

            {/* Event Horizon Footer Anchor */}
            <div className="mt-1 flex items-center gap-3 rounded-xl border border-dashed border-[var(--a-rule)] px-3.5 py-2.5 text-[13px] text-[var(--a-muted)]">
              <ArrowDown className="h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
              <span className="font-code">
                Accretion Horizon · Deep Gravity Well (r → rₛ)
              </span>
            </div>
          </div>
        </div>

        {/* Right: Selected Deck Architectural & Sensory Dossier */}
        <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--a-rule)] pb-3">
              <div>
                <p className="font-code text-[13px] font-semibold uppercase tracking-[0.16em] text-[var(--a-accent-text)]">
                  {selected.code}
                </p>
                <h4 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--a-ink)]">
                  {selected.name}
                </h4>
              </div>
              <span className="inline-flex items-center gap-1.5 font-code text-[13px] text-[var(--a-muted)]">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {selected.clockBadge}
              </span>
            </div>

            {/* Gravity pull indicator */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-code text-[13px] text-[var(--a-muted)]">
                <span>Relative Gravitational Pull</span>
                <span>{selected.elevation}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--a-ink)]/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${selected.gravityBar}`}
                  style={{ backgroundColor: selected.accentHex }}
                />
              </div>
            </div>

            {/* Hairline-divided architectural notes */}
            <dl className="divide-y divide-[var(--a-rule)] border-y border-[var(--a-rule)] text-[15px] leading-relaxed">
              <div className="py-3 grid gap-1 sm:grid-cols-12">
                <dt className="sm:col-span-4 font-code text-[13px] uppercase tracking-[0.12em] text-[var(--a-muted)]">
                  Atmosphere & Light
                </dt>
                <dd className="sm:col-span-8 text-[var(--a-ink)]/90">
                  {selected.atmosphere}
                </dd>
              </div>
              <div className="py-3 grid gap-1 sm:grid-cols-12">
                <dt className="sm:col-span-4 font-code text-[13px] uppercase tracking-[0.12em] text-[var(--a-muted)]">
                  Architecture
                </dt>
                <dd className="sm:col-span-8 text-[var(--a-ink)]/90">
                  {selected.architecture}
                </dd>
              </div>
              <div className="py-3 grid gap-1 sm:grid-cols-12">
                <dt className="sm:col-span-4 font-code text-[13px] uppercase tracking-[0.12em] text-[var(--a-muted)]">
                  Everyday Life
                </dt>
                <dd className="sm:col-span-8 text-[var(--a-ink)]/90">
                  {selected.sensoryNote}
                </dd>
              </div>
            </dl>
          </div>

          {/* Tracks set on this deck */}
          <div className="space-y-2.5">
            <p className="inline-flex items-center gap-1.5 font-code text-[13px] font-semibold uppercase tracking-[0.16em] text-[var(--a-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--a-accent-text)]" aria-hidden="true" />
              Songs set on this deck
            </p>
            <div className="flex flex-wrap gap-2">
              {deckTracks.map((t) => (
                <Link
                  key={t.slug}
                  href={`/persist/${t.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--a-rule)] bg-[var(--a-well)] px-4 text-[14px] font-semibold text-[var(--a-ink)] no-underline transition-colors hover:border-[var(--a-ink)]"
                >
                  <span className="font-code text-[13px] text-[var(--a-muted)]">{t.number}</span>
                  <span>{t.title}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--a-accent-text)]" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
