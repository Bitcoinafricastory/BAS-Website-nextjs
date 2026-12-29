import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

// Our own files (the logo, hero photos and so on) are read straight from the
// public folder. Don't fetch them from this site's own address instead:
// behind DigitalOcean's proxy, request.url says https://localhost:8080, which
// neither the server nor a visitor's browser can open.
const PUBLIC_DIR = path.join(process.cwd(), 'public');

/**
 * Turns a path such as "/assets/logo.webp?v=2" into a clean one, or null if
 * it would lead to another site ("//other.com", "/\\other.com").
 */
export function ownPath(raw) {
  if (typeof raw !== 'string' || !raw.startsWith('/')) return null;
  try {
    const url = new URL(raw, 'http://own.invalid');
    if (url.host !== 'own.invalid' || url.pathname.startsWith('//')) return null;
    return url.pathname + url.search;
  } catch {
    return null;
  }
}

/** The bytes of a file in public, or null if there is no such file. */
export async function readPublicFile(ownFilePath, maxBytes = Infinity) {
  try {
    const name = decodeURIComponent(ownFilePath.split('?')[0]);
    const file = path.join(PUBLIC_DIR, name);
    if (!file.startsWith(PUBLIC_DIR + path.sep)) return null;
    const info = await stat(file);
    if (!info.isFile() || info.size > maxBytes) return null;
    return await readFile(file);
  } catch {
    return null;
  }
}

/** A redirect to one of our own paths, on whatever address the visitor used. */
export function redirectToOwn(ownFilePath) {
  return new Response(null, { status: 302, headers: { Location: ownFilePath } });
}
