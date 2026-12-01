/**
 * Bounded, buffered HTTP 206 Partial Content streaming helpers for Cloudflare Workers.
 *
 * Why this exists:
 * Cloudflare Static Assets (`env.ASSETS.fetch`) ignores `Range` headers and returns
 * the entire 6–8 MB MP3 as a `200 OK` `ReadableStream`. Streaming an entire 7.5 MB
 * track through a long-lived Worker `ReadableStream` causes two severe failures:
 *   1. OpenNext strips `Content-Length` on streamed bodies, so any early stream close
 *      looks like EOF and cuts the song off mid-verse.
 *   2. Browsers throttle reading from the stream (backpressure) while a 3-minute song
 *      plays, causing Cloudflare Workers to terminate the idle stream mid-song.
 *
 * By capping each `206 Partial Content` response to `MAX_AUDIO_RANGE_CHUNK_BYTES` (1 MiB)
 * and returning a concrete `Uint8Array` buffer, every Worker invocation finishes in ~20ms
 * with an exact `Content-Length` header, and the browser's native media engine seamlessly
 * chains 1 MiB range requests from 0:00 to the exact final millisecond of every track.
 */

export const MAX_AUDIO_RANGE_CHUNK_BYTES = 2 * 1024 * 1024; // 2 MiB (~52s @ 320kbps, ~130s @ 128kbps)

export function parseByteRange(
  rangeHeader: string,
  totalSize: number,
  maxChunkBytes: number = MAX_AUDIO_RANGE_CHUNK_BYTES
): { start: number; end: number } | 'invalid' {
  const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
  if (!match) return 'invalid';

  let start = match[1] ? parseInt(match[1], 10) : NaN;
  let end = match[2] ? parseInt(match[2], 10) : NaN;

  if (Number.isNaN(start) && Number.isNaN(end)) {
    return 'invalid';
  }

  if (Number.isNaN(start)) {
    start = Math.max(0, totalSize - end);
    end = totalSize - 1;
  } else if (Number.isNaN(end)) {
    end = totalSize - 1;
  }

  if (start >= totalSize) {
    return 'invalid';
  }

  start = Math.max(0, start);
  end = Math.max(start, Math.min(end, totalSize - 1));

  if (maxChunkBytes > 0 && end - start + 1 > maxChunkBytes) {
    end = start + maxChunkBytes - 1;
  }

  return { start, end };
}

/**
 * Reads an exact inclusive byte slice `[start, end]` from a `ReadableStream`
 * into a concrete `Uint8Array` and cancels the upstream reader immediately
 * once `end` is reached.
 */
export async function readByteRangeBuffer(
  body: ReadableStream<Uint8Array>,
  start: number,
  end: number
): Promise<Uint8Array> {
  const targetLength = end - start + 1;
  const out = new Uint8Array(targetLength);
  const reader = body.getReader();
  let offset = 0;
  let written = 0;

  try {
    while (written < targetLength) {
      const { done, value } = await reader.read();
      if (done || !value) break;

      const chunkStart = offset;
      const chunkEnd = offset + value.byteLength - 1;
      offset += value.byteLength;

      if (chunkEnd < start) {
        continue;
      }

      const sliceFrom = Math.max(0, start - chunkStart);
      const sliceTo = Math.min(value.byteLength, end - chunkStart + 1);
      if (sliceTo > sliceFrom) {
        const piece = value.subarray(sliceFrom, sliceTo);
        const copyLen = Math.min(piece.byteLength, targetLength - written);
        out.set(piece.subarray(0, copyLen), written);
        written += copyLen;
      }

      if (chunkEnd >= end) {
        break;
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }

  return written === targetLength ? out : out.subarray(0, written);
}

export type R2Range =
  | { offset: number; length: number }
  | { suffix: number };

export interface R2ObjectBodyLike {
  body: ReadableStream<Uint8Array>;
  size: number;
  etag?: string;
  range?: { offset?: number; length?: number; suffix?: number };
}

export interface R2BucketLike {
  get: (
    key: string,
    options?: { range?: Headers | R2Range }
  ) => Promise<R2ObjectBodyLike | null>;
  head?: (key: string) => Promise<{ size: number; etag?: string } | null>;
}

/**
 * Serves an MP3 directly from Cloudflare R2 with native byte-range support.
 * R2 reads only the requested byte range at the storage layer (<1ms Worker CPU),
 * eliminating the 10ms Free Tier CPU limit failures completely.
 */
export async function serveAudioFromR2(
  bucket: R2BucketLike,
  key: string,
  request: Request,
  extraHeaders: Record<string, string>
): Promise<Response | null> {
  const rangeHeader = request.headers.get('range');
  const obj = await bucket.get(
    key,
    rangeHeader ? { range: request.headers } : undefined
  );
  if (!obj) return null;

  const headers = new Headers(extraHeaders);
  headers.set('Content-Type', 'audio/mpeg');
  headers.set('Accept-Ranges', 'bytes');
  if (obj.etag) {
    headers.set('ETag', obj.etag);
  }

  if (rangeHeader && obj.range && typeof obj.range.offset === 'number' && typeof obj.range.length === 'number') {
    const start = obj.range.offset;
    const end = start + obj.range.length - 1;
    headers.set('Content-Range', `bytes ${start}-${end}/${obj.size}`);
    headers.set('Content-Length', String(obj.range.length));
    return new Response(obj.body, { status: 206, headers });
  }

  headers.set('Content-Length', String(obj.size));
  return new Response(obj.body, { status: 200, headers });
}
