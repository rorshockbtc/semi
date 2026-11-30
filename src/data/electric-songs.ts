export interface ElectricTrack {
  number: string;
  slug: string;
  title: string;
  duration: string;
  moodLabel: string;
  tagline: string;
  story: string[];
  photoSrc: string;
  photoAlt: string;
  vaultFile: string;
}

export const ELECTRIC_ALBUM_META = {
  title: 'Electric',
  artist: 'Semi & Cubby',
  coverSrc: '/photos/electric/album-cover.jpg',
  subtitle: 'Four analog-warm songs of golden-hour memory, gratitude, and the spark between yesterday and today.',
  tagline: 'A 1970s Laurel Canyon homage by Semi & Cubby — gated early access for I/O Deluxe Edition owners.',
  intro:
    'Recorded in the spirit of warm cedar porches, California poppies, and open-reel tape. Electric looks back at yesterday with tenderness—and stands in today with unmistakable gratitude.',
};

export const ELECTRIC_TRACKS: ElectricTrack[] = [
  {
    number: '01',
    slug: 'yesterday',
    title: 'Yesterday',
    duration: '02:33',
    moodLabel: 'Side A · Track 01 · Golden-Hour Porch',
    tagline: 'A warm look over the shoulder—not to stay behind, but to thank the road that brought us here.',
    story: [
      'Yesterday opens Electric with the unhurried warmth of late-afternoon sun across a cedar porch. Rather than grieving what has passed, Semi & Cubby hold yesterday gently in the palm of the hand—remembering every mile that shaped today.',
      'The arrangement leans into 1970s folk-rock intimacy: woody acoustic strumming, honeyed harmonies, and a melody that feels like flipping through old Kodachrome slides with someone you love.',
    ],
    photoSrc: '/photos/electric/01-yesterday.jpg',
    photoAlt: 'Semi on a sunlit 1970s cedar porch with an acoustic guitar and California poppies, smiling warmly with nostalgic gratitude.',
    vaultFile: '01-semi-cubby-yesterday.mp3',
  },
  {
    number: '02',
    slug: 'you-are-loved',
    title: 'You Are Loved',
    duration: '02:38',
    moodLabel: 'Side A · Track 02 · Poppy Hillside',
    tagline: 'A simple, sunlit reminder meant to be spoken out loud while the afternoon is still warm.',
    story: [
      'You Are Loved is the open-hearted center of the EP—written like a letter left on a kitchen table beside a jar of wildflowers. It refuses irony in favor of plainspoken tenderness.',
      'Built on swaying 1960s/70s rhythm and warm vocal interplay between Semi and Cubby, the track glows with quiet gratitude for the people who keep showing up.',
    ],
    photoSrc: '/photos/electric/02-you-are-loved.jpg',
    photoAlt: 'Semi in a sunlit hillside meadow of golden California poppies and white daisies, radiating warmth and gratitude.',
    vaultFile: '02-semi-cubby-you-are-loved.mp3',
  },
  {
    number: '03',
    slug: 'mosquito-moon',
    title: 'Mosquito Moon',
    duration: '02:23',
    moodLabel: 'Side B · Track 03 · Twilight Porch Lantern',
    tagline: 'Summer dusk, porch screens, warm tungsten light, and the soft hum of night arriving.',
    story: [
      'Mosquito Moon steps into blue hour—that quiet pocket of evening when the porch lantern flickers on and the air cools enough to hear every cricket and distant chord.',
      'There is a wistful ache for summers gone by, balanced by the deep peace of still being here under the same crescent moon.',
    ],
    photoSrc: '/photos/electric/03-mosquito-moon.jpg',
    photoAlt: 'Semi on a twilight cabin porch lit by a warm amber lantern under a crescent moon, holding a stoneware mug.',
    vaultFile: '03-semi-cubby-mosquito-moon.mp3',
  },
  {
    number: '04',
    slug: 'copper-and-spark',
    title: 'Copper & Spark',
    duration: '02:38',
    moodLabel: 'Side B · Track 04 · Analog Tape Room',
    tagline: 'Where vintage wire meets living current—closing the EP with warmth, gratitude, and forward motion.',
    story: [
      'Copper & Spark brings the EP home in a sunlit analog tape room: brushed copper microphones, spinning reels, and the quiet thrill of two voices catching fire on the same take.',
      'It honors the craft of the 1960s and 70s without ever feeling trapped in amber—grateful for the past, electric in the present.',
    ],
    photoSrc: '/photos/electric/04-copper-and-spark.jpg',
    photoAlt: 'Semi in a sunlit 1970s analog recording studio beside a copper condenser microphone and reel-to-reel tape machine.',
    vaultFile: '04-semi-cubby-copper-and-spark.mp3',
  },
];

export const ELECTRIC_AUDIO_MANIFEST: Record<string, { vaultFile: string; title: string }> =
  Object.fromEntries(
    ELECTRIC_TRACKS.map((t) => [t.slug, { vaultFile: t.vaultFile, title: t.title }])
  );

export function getElectricTrack(slug: string): ElectricTrack | undefined {
  return ELECTRIC_TRACKS.find((t) => t.slug === slug);
}
