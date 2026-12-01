import fs from 'node:fs';
import path from 'node:path';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { PERSIST_AUDIO_MANIFEST } from '@/data/persist-songs';
import {
  MAX_AUDIO_RANGE_CHUNK_BYTES,
  parseByteRange,
  readByteRangeBuffer,
  serveAudioFromR2,
  type R2BucketLike,
} from '@/lib/audio-stream';

export const dynamic = 'force-dynamic';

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
 * Unrestricted stream-only endpoint for `/persist/all` with full HTTP 206 Partial Content
 * byte-range support (required by iOS Safari and mobile browsers).
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const entry = PERSIST_AUDIO_MANIFEST[slug];
  if (!entry) {
    return new Response('Persist track not found', { status: 404 });
  }

  const rangeHeader = request.headers.get('range');
  const { assets, r2 } = await getCloudflareBindings();

  const streamHeadersBase = {
    'Content-Type': 'audio/mpeg',
    'Accept-Ranges': 'bytes',
    'Content-Disposition': 'inline',
    'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800, no-transform',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Range',
  };

  if (r2) {
    const r2Res = await serveAudioFromR2(r2, `persist-vault/${entry.vaultFile}`, request, streamHeadersBase);
    if (r2Res) return r2Res;
  }

  if (assets) {
    const assetUrl = new URL(`/persist-vault/${entry.vaultFile}`, request.url);
    const upstreamHeaders: Record<string, string> = { 'Accept-Encoding': 'identity' };
    if (rangeHeader) upstreamHeaders.Range = rangeHeader;

    const res = await assets.fetch(new Request(assetUrl.toString(), { headers: upstreamHeaders }));
    if (!res.ok && res.status !== 206) {
      return new Response('Persist audio asset missing', { status: 404 });
    }

    if (rangeHeader && res.status === 206 && res.headers.get('content-range')) {
      const upstreamLen = Number(res.headers.get('content-length') ?? '0');
      if (upstreamLen > 0 && upstreamLen <= MAX_AUDIO_RANGE_CHUNK_BYTES) {
        const buf = new Uint8Array(await res.arrayBuffer());
        return new Response(buf, {
          status: 206,
          headers: {
            ...streamHeadersBase,
            'Content-Range': res.headers.get('content-range')!,
            'Content-Length': String(buf.byteLength),
          },
        });
      }
    }

    const totalSize = Number(res.headers.get('content-length') ?? '0') || entry.size;
    if (!rangeHeader || !res.body) {
      return new Response(res.body, {
        status: 200,
        headers: {
          ...streamHeadersBase,
          'Content-Length': String(totalSize),
        },
      });
    }

    const parsed = parseByteRange(rangeHeader, totalSize, MAX_AUDIO_RANGE_CHUNK_BYTES);
    if (!parsed || parsed === 'invalid') {
      await res.body.cancel().catch(() => {});
      return new Response('Requested Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${totalSize}` },
      });
    }

    const chunk = await readByteRangeBuffer(res.body, parsed.start, parsed.end);
    const actualEnd = parsed.start + chunk.byteLength - 1;
    return new Response(
      chunk.buffer.slice(chunk.byteOffset, chunk.byteOffset + chunk.byteLength) as ArrayBuffer,
      {
        status: 206,
        headers: {
          ...streamHeadersBase,
          'Content-Range': `bytes ${parsed.start}-${actualEnd}/${totalSize}`,
          'Content-Length': String(chunk.byteLength),
        },
      }
    );
  }

  // Local Node.js dev / test fallback
  const localPath = path.join(process.cwd(), 'public', 'persist-vault', entry.vaultFile);
  if (!fs.existsSync(/*turbopackIgnore: true*/ localPath)) {
    return new Response('Persist audio asset not found on disk', { status: 404 });
  }

  const stat = fs.statSync(/*turbopackIgnore: true*/ localPath);
  const totalSize = stat.size;

  if (rangeHeader) {
    const parsed = parseByteRange(rangeHeader, totalSize, MAX_AUDIO_RANGE_CHUNK_BYTES);
    if (!parsed || parsed === 'invalid') {
      return new Response('Requested Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${totalSize}` },
      });
    }
    const { start, end } = parsed;
    const chunkSize = end - start + 1;
    const fd = fs.openSync(/*turbopackIgnore: true*/ localPath, 'r');
    const buf = Buffer.alloc(chunkSize);
    fs.readSync(fd, buf, 0, chunkSize, start);
    fs.closeSync(fd);

    return new Response(buf, {
      status: 206,
      headers: {
        ...streamHeadersBase,
        'Content-Range': `bytes ${start}-${end}/${totalSize}`,
        'Content-Length': String(chunkSize),
      },
    });
  }

  const buf = fs.readFileSync(/*turbopackIgnore: true*/ localPath);
  return new Response(buf, {
    status: 200,
    headers: {
      ...streamHeadersBase,
      'Content-Length': String(totalSize),
    },
  });
}
