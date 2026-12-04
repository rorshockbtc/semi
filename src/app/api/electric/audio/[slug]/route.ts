import fs from 'node:fs';
import path from 'node:path';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { ELECTRIC_AUDIO_MANIFEST } from '@/data/electric-songs';
import { DELUXE_COOKIE_NAME, verifyPurchaseToken } from '@/lib/album-purchases';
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

function extractToken(req: Request): string | null {
  const url = new URL(req.url);
  const qToken = url.searchParams.get('token')?.trim();
  if (qToken) return qToken;

  const auth = req.headers.get('authorization');
  if (auth?.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }

  const cookieHeader = req.headers.get('cookie') || '';
  const match = new RegExp(`(?:^|;\\s*)${DELUXE_COOKIE_NAME}=([^;]+)`).exec(cookieHeader);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Stream-only, I/O Deluxe Edition-gated audio endpoint for Semi & Cubby - Electric.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const entry = ELECTRIC_AUDIO_MANIFEST[slug];
  if (!entry) {
    return new Response('Electric track not found', { status: 404 });
  }

  const token = extractToken(request);
  const authCheck = await verifyPurchaseToken(token);
  const isOwner = authCheck.valid && authCheck.email?.toLowerCase() === 'cubby@colonhyphenbracket.pink';
  if (!isOwner) {
    return new Response(
      'Electric is currently in workshopping (visual preview only). Request early access on /electric.',
      { status: 403 }
    );
  }

  const rangeHeader = request.headers.get('range');
  const { assets, r2 } = await getCloudflareBindings();

  const streamHeadersBase = {
    'Content-Type': 'audio/mpeg',
    'Accept-Ranges': 'bytes',
    'Content-Disposition': 'inline',
    'Cache-Control': 'private, max-age=3600, no-transform',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Range, Cookie',
  };

  if (r2) {
    const r2Res = await serveAudioFromR2(r2, `electric-vault/${entry.vaultFile}`, request, streamHeadersBase);
    if (r2Res) return r2Res;
  }

  if (assets) {
    const assetUrl = new URL(`/electric-vault/${entry.vaultFile}`, request.url);
    const upstreamHeaders: Record<string, string> = { 'Accept-Encoding': 'identity' };
    if (rangeHeader) upstreamHeaders.Range = rangeHeader;

    const res = await assets.fetch(new Request(assetUrl.toString(), { headers: upstreamHeaders }));
    if (!res.ok && res.status !== 206) {
      return new Response('Electric audio asset missing', { status: 404 });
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

    if (rangeHeader && res.body) {
      const totalLength = Number(res.headers.get('content-length') || '0');
      if (totalLength > 0) {
        const range = parseByteRange(rangeHeader, totalLength, MAX_AUDIO_RANGE_CHUNK_BYTES);
        if (!range || range === 'invalid') {
          await res.body.cancel().catch(() => {});
          return new Response('Requested Range Not Satisfiable', {
            status: 416,
            headers: { 'Content-Range': `bytes */${totalLength}` },
          });
        }
        const { start, end } = range;
        const chunk = await readByteRangeBuffer(res.body, start, end);
        const actualEnd = start + chunk.byteLength - 1;
        return new Response(
          chunk.buffer.slice(chunk.byteOffset, chunk.byteOffset + chunk.byteLength) as ArrayBuffer,
          {
            status: 206,
            headers: {
              ...streamHeadersBase,
              'Content-Range': `bytes ${start}-${actualEnd}/${totalLength}`,
              'Content-Length': String(chunk.byteLength),
            },
          }
        );
      }
    }

    return new Response(res.body, {
      status: 200,
      headers: {
        ...streamHeadersBase,
        ...(res.headers.get('content-length')
          ? { 'Content-Length': res.headers.get('content-length')! }
          : {}),
      },
    });
  }

  const diskPath = path.join(process.cwd(), 'public', 'electric-vault', entry.vaultFile);
  if (!fs.existsSync(/*turbopackIgnore: true*/ diskPath)) {
    return new Response('Electric audio file not found', { status: 404 });
  }
  const stat = fs.statSync(/*turbopackIgnore: true*/ diskPath);
  const totalSize = stat.size;

  if (rangeHeader) {
    const range = parseByteRange(rangeHeader, totalSize);
    if (!range || range === 'invalid') {
      return new Response('Requested Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${totalSize}` },
      });
    }
    const { start, end } = range;
    const nodeStream = fs.createReadStream(/*turbopackIgnore: true*/ diskPath, { start, end });
    const webStream = new ReadableStream<Uint8Array>({
      start(controller) {
        nodeStream.on('data', (chunk) =>
          controller.enqueue(chunk instanceof Uint8Array ? chunk : new Uint8Array(Buffer.from(chunk)))
        );
        nodeStream.on('end', () => controller.close());
        nodeStream.on('error', (err) => controller.error(err));
      },
      cancel() {
        nodeStream.destroy();
      },
    });
    return new Response(webStream, {
      status: 206,
      headers: {
        ...streamHeadersBase,
        'Content-Range': `bytes ${start}-${end}/${totalSize}`,
        'Content-Length': String(end - start + 1),
      },
    });
  }

  const buf = fs.readFileSync(/*turbopackIgnore: true*/ diskPath);
  return new Response(buf, {
    status: 200,
    headers: {
      ...streamHeadersBase,
      'Content-Length': String(totalSize),
    },
  });
}
