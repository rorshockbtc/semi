import fs from 'node:fs';
import path from 'node:path';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { PUBLIC_AUDIO_BYTE_SIZES } from '../../../../data/audio-manifest.ts';
import {
  MAX_AUDIO_RANGE_CHUNK_BYTES,
  parseByteRange,
  readByteRangeBuffer,
  serveAudioFromR2,
  type R2BucketLike,
} from '../../../../lib/audio-stream.ts';

export { parseByteRange, readByteRangeBuffer };

export const dynamic = 'force-dynamic';

// Only serve the 12 commercial tracks publicly (01 through 12); bonus takes live in /api/album/bonus/[slug]
const VALID_FILENAME_RE = /^(0[1-9]|1[0-2])-semi-[a-z0-9-]+\.mp3$/;
const CACHE_CONTROL =
  process.env.NODE_ENV === 'development'
    ? 'no-cache, no-transform'
    : 'public, max-age=86400, stale-while-revalidate=604800, no-transform';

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

function resolveLocalAudioPath(filename: string): string | null {
  try {
    const localPath = path.join(process.cwd(), 'public', 'audio', filename);
    if (fs.existsSync(localPath)) {
      return localPath;
    }
  } catch {
    // Local filesystem unavailable on edge runtime
  }
  return null;
}

function rangeErrorResponse(totalSize: number): Response {
  return new Response(null, {
    status: 416,
    headers: {
      'Content-Range': `bytes */${totalSize}`,
      'Accept-Ranges': 'bytes',
      Vary: 'Range',
    },
  });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  if (!VALID_FILENAME_RE.test(filename)) {
    return new Response('Invalid audio filename', { status: 400 });
  }

  const rangeHeader = request.headers.get('range');
  const { assets, r2 } = await getCloudflareBindings();

  if (r2) {
    const r2Res = await serveAudioFromR2(r2, `audio/${filename}`, request, {
      'Cache-Control': CACHE_CONTROL,
      Vary: 'Range',
    });
    if (r2Res) return r2Res;
  }

  if (assets) {
    const assetUrl = new URL(`/audio/${filename}`, request.url);
    const upstreamHeaders: Record<string, string> = {
      'Accept-Encoding': 'identity',
    };
    if (rangeHeader) {
      upstreamHeaders.Range = rangeHeader;
    }

    const res = await assets.fetch(
      new Request(assetUrl.toString(), { headers: upstreamHeaders })
    );

    if (!res.ok && res.status !== 206) {
      return new Response('Audio file not found', { status: 404 });
    }

    // If Cloudflare ASSETS natively returned a bounded 206 with Content-Range + Content-Length, buffer and return it
    if (rangeHeader && res.status === 206 && res.headers.get('content-range')) {
      const upstreamLen = Number(res.headers.get('content-length') ?? '0');
      if (upstreamLen > 0 && upstreamLen <= MAX_AUDIO_RANGE_CHUNK_BYTES) {
        const buf = new Uint8Array(await res.arrayBuffer());
        const headers = new Headers();
        headers.set('Content-Type', 'audio/mpeg');
        headers.set('Accept-Ranges', 'bytes');
        headers.set('Content-Range', res.headers.get('content-range')!);
        headers.set('Content-Length', String(buf.byteLength));
        headers.set('Cache-Control', CACHE_CONTROL);
        headers.set('Vary', 'Range');
        return new Response(buf, { status: 206, headers });
      }
    }

    const totalSize =
      Number(res.headers.get('content-length') ?? '0') ||
      PUBLIC_AUDIO_BYTE_SIZES[filename] ||
      0;

    if (!rangeHeader || !totalSize || !res.body) {
      const headers = new Headers();
      headers.set('Content-Type', 'audio/mpeg');
      headers.set('Accept-Ranges', 'bytes');
      if (totalSize > 0) {
        headers.set('Content-Length', String(totalSize));
      }
      headers.set('Cache-Control', CACHE_CONTROL);
      headers.set('Vary', 'Range');
      return new Response(res.body, { status: 200, headers });
    }

    const parsed = parseByteRange(rangeHeader, totalSize, MAX_AUDIO_RANGE_CHUNK_BYTES);
    if (parsed === 'invalid') {
      await res.body.cancel().catch(() => {});
      return rangeErrorResponse(totalSize);
    }

    const { start, end } = parsed;
    const chunk = await readByteRangeBuffer(res.body, start, end);
    const actualEnd = start + chunk.byteLength - 1;
    return new Response(chunk.buffer.slice(chunk.byteOffset, chunk.byteOffset + chunk.byteLength) as ArrayBuffer, {
      status: 206,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(chunk.byteLength),
        'Content-Range': `bytes ${start}-${actualEnd}/${totalSize}`,
        'Accept-Ranges': 'bytes',
        'Cache-Control': CACHE_CONTROL,
        Vary: 'Range',
      },
    });
  }

  // Local filesystem fallback (next dev / next start / contract tests)
  const localPath = resolveLocalAudioPath(filename);
  if (!localPath) {
    return new Response('Audio file not found', { status: 404 });
  }

  const totalSize = fs.statSync(localPath).size;
  if (!rangeHeader) {
    const stream = fs.createReadStream(localPath);
    return new Response(stream as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(totalSize),
        'Accept-Ranges': 'bytes',
        'Cache-Control': CACHE_CONTROL,
        Vary: 'Range',
      },
    });
  }

  const parsed = parseByteRange(rangeHeader, totalSize);
  if (parsed === 'invalid') {
    return rangeErrorResponse(totalSize);
  }

  const { start, end } = parsed;
  const chunkSize = end - start + 1;
  const chunk = Buffer.allocUnsafe(chunkSize);
  const fd = fs.openSync(localPath, 'r');
  try {
    fs.readSync(fd, chunk, 0, chunkSize, start);
  } finally {
    fs.closeSync(fd);
  }

  return new Response(chunk, {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Length': String(chunkSize),
      'Content-Range': `bytes ${start}-${end}/${totalSize}`,
      'Accept-Ranges': 'bytes',
      'Cache-Control': CACHE_CONTROL,
      Vary: 'Range',
    },
  });
}

export async function HEAD(
  request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  if (!VALID_FILENAME_RE.test(filename)) {
    return new Response(null, { status: 400 });
  }

  const { assets } = await getCloudflareBindings();
  if (assets) {
    const assetUrl = new URL(`/audio/${filename}`, request.url);
    const res = await assets.fetch(
      new Request(assetUrl.toString(), {
        method: 'HEAD',
        headers: { 'Accept-Encoding': 'identity' },
      })
    );
    if (!res.ok) {
      return new Response(null, { status: 404 });
    }
    const totalSize =
      Number(res.headers.get('content-length') ?? '0') ||
      PUBLIC_AUDIO_BYTE_SIZES[filename] ||
      0;
    const headers = new Headers();
    headers.set('Content-Type', 'audio/mpeg');
    headers.set('Accept-Ranges', 'bytes');
    if (totalSize > 0) {
      headers.set('Content-Length', String(totalSize));
    }
    headers.set('Cache-Control', CACHE_CONTROL);
    headers.set('Vary', 'Range');
    return new Response(null, { status: 200, headers });
  }

  const localPath = resolveLocalAudioPath(filename);
  if (!localPath) {
    return new Response(null, { status: 404 });
  }

  const totalSize = fs.statSync(localPath).size;
  return new Response(null, {
    status: 200,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Length': String(totalSize),
      'Accept-Ranges': 'bytes',
      'Cache-Control': CACHE_CONTROL,
      Vary: 'Range',
    },
  });
}
