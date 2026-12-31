import sharp from '@/lib/sharp';
import { ALLOWED_WIDTHS, RESIZABLE_HOSTS } from '@/lib/image-sizes.mjs';
import { ownPath, readPublicFile, redirectToOwn } from '@/lib/public-file';

// Image resizer used by the custom next/image loader (src/lib/image-loader.js).
//   /img?url=<encoded source>&w=<width>
// Returns the image at that width as WebP. The CDN caches every result, so
// each photo/width pair is resized once, not on every visit.
//
// Safety: only our own files and a short list of hosts are accepted, and only
// a fixed set of widths, so it can't be used as an open proxy or to fill the
// cache with endless variants. On any failure it redirects to the original.

const MAX_INPUT_BYTES = 20 * 1024 * 1024;
const QUALITY = 70;

// { own: "/assets/…" } for our files, { remote: "https://…" } for allowed hosts.
function resolveSource(raw) {
  if (!raw) return null;
  if (raw.startsWith('/')) {
    const own = ownPath(raw);
    return own && !own.startsWith('/img') ? { own } : null;
  }
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:' && RESIZABLE_HOSTS.includes(url.hostname)) return { remote: url.href };
  } catch {}
  return null;
}

async function loadSource({ own, remote }) {
  if (own) {
    const file = await readPublicFile(own, MAX_INPUT_BYTES);
    if (!file) throw new Error('not in public');
    return file;
  }
  const upstream = await fetch(remote, { signal: AbortSignal.timeout(15000) });
  if (!upstream.ok) throw new Error(`upstream ${upstream.status}`);
  const length = Number(upstream.headers.get('content-length') || 0);
  if (length > MAX_INPUT_BYTES) throw new Error('too large');
  const input = Buffer.from(await upstream.arrayBuffer());
  if (input.length > MAX_INPUT_BYTES) throw new Error('too large');
  return input;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const source = resolveSource(searchParams.get('url'));
  const width = Number(searchParams.get('w'));
  if (!source || !ALLOWED_WIDTHS.includes(width)) {
    return new Response('Bad request', { status: 400 });
  }

  try {
    const input = await loadSource(source);
    const output = await sharp(input, { failOn: 'none' })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toBuffer();

    return new Response(output, {
      headers: {
        'Content-Type': 'image/webp',
        'Content-Length': String(output.length),
        // Firebase URLs change when a photo is replaced, so a long cache is
        // safe for them. Our own files keep their name, so cache those less.
        'Cache-Control': source.own
          ? 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400'
          : 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    });
  } catch (err) {
    console.warn('img resize failed, redirecting to original:', source.own || source.remote, err?.message);
    return source.own ? redirectToOwn(source.own) : Response.redirect(source.remote, 302);
  }
}
