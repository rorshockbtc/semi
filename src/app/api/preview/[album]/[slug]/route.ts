import fs from 'node:fs';
import path from 'node:path';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import {
  MAX_AUDIO_RANGE_CHUNK_BYTES,
  parseByteRange,
  readByteRangeBuffer,
  serveAudioFromR2,
  type R2BucketLike,
} from '@/lib/audio-stream';

export const dynamic = 'force-dynamic';

const VALID_ALBUM = new Set(['persist', 'electric']);
const VALID_SLUG_RE = /^[a-z0-9-]+$/;

type AssetsBinding = {
  fetch: (req: Request | string) => Promise<Response>;
};

async function getCloudflareBindings(): Promise<{
  assets: AssetsBinding | null;
  r2: R2BucketLike | null;
}> {
  if (typeof navigator === 'undefined' || navigator.userAgent !== 'Cloudflare-Workers') {
    return { assets: null, r2: null };
  }
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as { ASSETS?: AssetsBinding; semi_audio?: R2BucketLike } | undefined;
    return { assets: env?.ASSETS ?? null, r2: env?.semi_audio ?? null };
  } catch {
    return { assets: null, r2: null };
  }
}

/**
 * Public 25-second preview clip endpoint for Persist & Electric.
 * Physically truncated to 25s with fade-in/fade-out — safe to stream publicly
 * without ever exposing the full Deluxe tracks.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ album: string; slug: string }> }
) {
  const { album, slug } = await params;
  if (!VALID_ALBUM.has(album) || !VALID_SLUG_RE.test(slug)) {
    return new Response('Invalid preview request', { status: 400 });
  }

  const rangeHeader = request.headers.get('range');
  const { assets, r2 } = await getCloudflareBindings();

  const headersBase = {
    'Content-Type': 'audio/mpeg',
    'Accept-Ranges': 'bytes',
    'Content-Disposition': 'inline',
    'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800, no-transform',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Range',
  };

  if (r2) {
    const r2Res = await serveAudioFromR2(r2, `previews/${album}/${slug}.mp3`, request, headersBase);
    if (r2Res) return r2Res;
  }

  if (assets) {
    const assetUrl = new URL(`/previews/${album}/${slug}.mp3`, request.url);
    const res = await assets.fetch(new Request(assetUrl.toString(), { headers: { 'Accept-Encoding': 'identity' } }));
    if (!res.ok) return new Response('Preview not found', { status: 404 });

    const totalSize = Number(res.headers.get('content-length') ?? '0');
    if (!rangeHeader || !totalSize || !res.body) {
      return new Response(res.body, {
        status: 200,
        headers: { ...headersBase, ...(totalSize ? { 'Content-Length': String(totalSize) } : {}) },
      });
    }
    const parsed = parseByteRange(rangeHeader, totalSize, MAX_AUDIO_RANGE_CHUNK_BYTES);
    if (parsed === 'invalid') {
      await res.body.cancel().catch(() => {});
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${totalSize}` } });
    }
    const chunk = await readByteRangeBuffer(res.body, parsed.start, parsed.end);
    const actualEnd = parsed.start + chunk.byteLength - 1;
    return new Response(
      chunk.buffer.slice(chunk.byteOffset, chunk.byteOffset + chunk.byteLength) as ArrayBuffer,
      {
        status: 206,
        headers: {
          ...headersBase,
          'Content-Range': `bytes ${parsed.start}-${actualEnd}/${totalSize}`,
          'Content-Length': String(chunk.byteLength),
        },
      }
    );
  }

  const localPath = path.join(process.cwd(), 'public', 'previews', album, `${slug}.mp3`);
  if (!fs.existsSync(/*turbopackIgnore: true*/ localPath)) {
    return new Response('Preview not found', { status: 404 });
  }
  const totalSize = fs.statSync(/*turbopackIgnore: true*/ localPath).size;
  if (rangeHeader) {
    const parsed = parseByteRange(rangeHeader, totalSize, MAX_AUDIO_RANGE_CHUNK_BYTES);
    if (parsed === 'invalid') {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${totalSize}` } });
    }
    const chunkSize = parsed.end - parsed.start + 1;
    const fd = fs.openSync(/*turbopackIgnore: true*/ localPath, 'r');
    const buf = Buffer.alloc(chunkSize);
    fs.readSync(fd, buf, 0, chunkSize, parsed.start);
    fs.closeSync(fd);
    return new Response(buf, {
      status: 206,
      headers: {
        ...headersBase,
        'Content-Range': `bytes ${parsed.start}-${parsed.end}/${totalSize}`,
        'Content-Length': String(chunkSize),
      },
    });
  }
  const buf = fs.readFileSync(/*turbopackIgnore: true*/ localPath);
  return new Response(buf, {
    status: 200,
    headers: { ...headersBase, 'Content-Length': String(totalSize) },
  });
}
