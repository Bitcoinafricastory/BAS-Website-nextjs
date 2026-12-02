import { SITE_URL } from '@/lib/schema';

// WebSub (formerly PubSubHubbub): tells subscribers, including Google's
// Feedfetcher, that the RSS feed changed, so they fetch it now instead of on
// their own schedule. Free, needs no key or account. Google can't use
// IndexNow and retired its sitemap ping in 2023, so this and the feed being
// listed as a sitemap are the remaining ways to nudge it without Search
// Console. The feed advertises this hub in an <atom:link rel="hub">.

export const WEBSUB_HUB = 'https://pubsubhubbub.appspot.com/';
export const FEED_URL = `${SITE_URL}/rss.xml`;

/**
 * Refresh our cached feed, then tell the hub it changed. Run after the
 * response (via `after`), once the revalidation has taken effect, so the hub
 * reads the new feed and not the cached one. Never throws.
 */
export async function announceFeedUpdate() {
  try {
    // A plain visit regenerates the feed after revalidatePath.
    await fetch(FEED_URL, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    const res = await fetch(WEBSUB_HUB, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ 'hub.mode': 'publish', 'hub.url': FEED_URL }),
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    // 204 means accepted.
    if (!res.ok) console.warn('WebSub ping failed:', res.status);
    return { status: res.status };
  } catch (err) {
    console.warn('WebSub ping failed:', err?.message || err);
    return { error: String(err?.message || err) };
  }
}
