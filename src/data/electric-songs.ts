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
  subtitle: 'Analog-warm songs of golden-hour memory, gratitude, and the spark between yesterday and today.',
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
    tagline: 'Where vintage wire meets living current—warmth, gratitude, and forward motion.',
    story: [
      'Copper & Spark settles into a sunlit analog tape room: brushed copper microphones, spinning reels, and the quiet thrill of two voices catching fire on the same take.',
      'It honors the craft of the 1960s and 70s without ever feeling trapped in amber—grateful for the past, electric in the present.',
    ],
    photoSrc: '/photos/electric/04-copper-and-spark.jpg',
    photoAlt: 'Semi in a sunlit 1970s analog recording studio beside a copper condenser microphone and reel-to-reel tape machine.',
    vaultFile: '04-semi-cubby-copper-and-spark.mp3',
  },
  {
    number: '05',
    slug: 'green-river-line',
    title: 'Green River Line',
    duration: '02:53',
    moodLabel: 'Side B · Track 05 · Riverbank Golden Hour',
    tagline: 'Following the slow bend of the water—where memory softens and today feels wide open.',
    story: [
      'Green River Line drifts along the bank at late-summer golden hour, pairing warm 1970s folk-rock sway with the unhurried cadence of a river that has carried a hundred seasons before this one.',
      'Semi & Cubby trace the line between what we miss and what we still get to hold—arriving at a chorus that feels like stepping barefoot onto sun-warmed river stone.',
    ],
    photoSrc: '/photos/electric/05-green-river-line.jpg',
    photoAlt: 'Semi sitting beside a slow-moving green river at golden hour in a vintage 1970s crocheted vest, smiling with nostalgic warmth and gratitude.',
    vaultFile: '05-semi-cubby-green-river-line.mp3',
  },
  {
    number: '06',
    slug: 'highway-nine',
    title: 'Highway Nine',
    duration: '03:02',
    moodLabel: 'Side B · Track 06 · Two-Lane Golden Hour',
    tagline: 'Windows down on a two-lane road—every mile marker a memory, every bend a thank-you.',
    story: [
      'Highway Nine rolls out like a long drive home at the end of summer: telephone poles ticking past, the radio half-tuned, and the low sun turning the fields to brass.',
      'Semi & Cubby let the road do the remembering. The song never asks to turn around—it just keeps the window down and lets yesterday ride along in the passenger seat.',
    ],
    photoSrc: '/photos/electric/06-highway-nine.jpg',
    photoAlt: 'Semi leaning against a sun-faded 1960s pickup on a rural highway shoulder at golden hour, guitar case at her feet, smiling with warm gratitude.',
    vaultFile: '06-semi-cubby-highway-nine.mp3',
  },
  {
    number: '07',
    slug: 'come-on-and-feel-it',
    title: 'Come On & Feel It',
    duration: '02:58',
    moodLabel: 'Side B · Track 07 · Barn Dance Afternoon',
    tagline: 'An open invitation to sway—barefoot on warm boards, tambourine in hand, nothing to prove.',
    story: [
      'Come On & Feel It is the moment the record stands up and dances. Built on a loose, swinging groove and hand percussion, it sounds like an afternoon gathering where nobody is watching the clock.',
      'Underneath the joy is the same gratitude that runs through all of Electric: the simple, unrepeatable gift of being here, together, right now.',
    ],
    photoSrc: '/photos/electric/07-come-on-and-feel-it.jpg',
    photoAlt: 'Semi mid-laugh, dancing barefoot in a marigold peasant dress inside a sunlit barn with string lights and a tambourine.',
    vaultFile: '07-semi-cubby-come-on-and-feel-it.mp3',
  },
  {
    number: '08',
    slug: 'mercy-and-thunder',
    title: 'Mercy & Thunder',
    duration: '02:53',
    moodLabel: 'Side B · Track 08 · Porch Storm Light',
    tagline: 'A summer storm rolling over the hills—fear and grace arriving on the same wind.',
    story: [
      'Mercy & Thunder stands on the porch as the sky turns slate blue. The arrangement gathers like weather: a patient build, a crack of electric guitar, and then the soft relief of rain.',
      'It holds two truths at once—that storms come, and that mercy usually comes right behind them. Semi sings it calmly, the way you talk to someone you love while the thunder passes.',
    ],
    photoSrc: '/photos/electric/08-mercy-and-thunder.jpg',
    photoAlt: 'Semi on a farmhouse porch holding a vintage electric guitar as a summer thunderstorm rolls in, golden light breaking through slate clouds.',
    vaultFile: '08-semi-cubby-mercy-and-thunder.mp3',
  },
  {
    number: 'Bonus',
    slug: 'green-river-line-alternate',
    title: 'Green River Line (Alternate Take)',
    duration: '03:02',
    moodLabel: 'Bonus · Late-Evening Tape Reel',
    tagline: 'An unhurried, lamp-lit alternate take captured after dusk while the reels were still warm.',
    story: [
      'Recorded in the quiet after-hours glow of the same session, this alternate take of Green River Line lets the arrangement breathe a little wider—more room tone, softer edges, and the unmistakable hush of late evening.',
      'It closes the collection the way the best 1970s records always did: not with a grand finale, but with a warm light left on in the window.',
    ],
    photoSrc: '/photos/electric/06-green-river-line-alternate.jpg',
    photoAlt: 'Semi in a wood-paneled 1970s home studio at dusk beside a reel-to-reel tape machine, smiling with tender gratitude.',
    vaultFile: '06-semi-cubby-green-river-line-alternate.mp3',
  },
];

export const ELECTRIC_AUDIO_MANIFEST: Record<string, { vaultFile: string; title: string }> =
  Object.fromEntries(
    ELECTRIC_TRACKS.map((t) => [t.slug, { vaultFile: t.vaultFile, title: t.title }])
  );

export function getElectricTrack(slug: string): ElectricTrack | undefined {
  return ELECTRIC_TRACKS.find((t) => t.slug === slug);
}
