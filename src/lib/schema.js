// Centralized schema.org / structured-data builders.
// Keeping these in one place means every page emits consistent, valid JSON-LD
// that Google, Bing, and AI answer engines (ChatGPT, Claude, Perplexity,
// Gemini) can parse reliably.

const SITE_URL = 'https://www.bitcoinafricastory.com';
const SITE_NAME = 'Bitcoin Africa Story';
const LOGO_URL = `${SITE_URL}/assets/BitcoinAfricaStoryLogo.png`;

export const SOCIAL_PROFILES = [
  'https://x.com/btcafricastory',
  'https://youtube.com/@bitcoinafricastory',
  'https://t.me/+KirVlW8gMMtlNDI8',
  'https://www.linkedin.com/company/bitcoin-africa-story/',
  'https://primal.net/p/nprofile1qqs0tmrphute79adfe4r3h8qdkdgqw3fz9244238x2ss53lmhft3jug4hhw4r',
];

// Our original stories and podcast episodes are free to reuse under CC BY-SA
// 4.0 (see /terms#licence). Emitted as `license` in JSON-LD, RSS and the
// machine endpoints so reusers and grant reviewers can verify it.
export const CONTENT_LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/';

export function resolveImageUrl(image) {
  if (!image) return null;
  // Already absolute — use as-is.
  if (image.startsWith('http')) return image;
  // A data: URI (or any other scheme) is NOT a relative path. Some records
  // have base64 blobs stored where a URL was expected; prepending SITE_URL
  // to those produced strings like
  // "https://site.com/data:image/jpeg;base64,..." which Google rejects as an
  // invalid URL and which invalidates the whole structured-data item.
  // Returning null lets callers fall back to a valid image instead.
  if (/^[a-z][a-z0-9+.-]*:/i.test(image)) return null;
  return `${SITE_URL}${image.startsWith('/') ? '' : '/'}${image}`;
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    // Stable @id so other schema nodes on the same page (NewsArticle,
    // PodcastSeries, VideoObject, WebSite) can reference this node by @id
    // instead of re-declaring the organization inline. Browsers/crawlers
    // resolve @id references across every JSON-LD <script> block present on
    // a rendered page, not just within one block.
    '@id': `${SITE_URL}/#organization`,
    // Both types are accurate: we publish news (NewsMediaOrganization) and run
    // free Bitcoin education programs (EducationalOrganization). Declaring both
    // is a stronger, more specific entity signal than the generic "Organization".
    '@type': ['NewsMediaOrganization', 'EducationalOrganization'],
    name: SITE_NAME,
    alternateName: 'BAS',
    url: SITE_URL,
    logo: { '@type': 'ImageObject', url: LOGO_URL },
    description:
      'Independent media and education platform documenting Bitcoin adoption, innovation, and impact across the African continent.',
    foundingDate: '2024',
    sameAs: SOCIAL_PROFILES,
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'bitcoinafricastory@proton.me',
      contactType: 'editorial',
    },
    knowsAbout: [
      'Bitcoin',
      'Bitcoin adoption in Africa',
      'Bitcoin education',
      'Circular economies',
      'Lightning Network',
      'African fintech',
    ],
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@id': `${SITE_URL}/#website`,
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Structured data for a directory profile page (/directory/[slug]).
 * Emits Person schema for entity type "person", Organization for everything
 * else — both are valid schema.org types search engines and AI answer
 * engines already understand, so each profile can rank independently.
 */
export function directoryEntitySchema(entity) {
  const pageUrl = `${SITE_URL}/directory/${entity.slug}`;
  const sameAs = [entity.website, entity.socialLinks?.twitter, entity.socialLinks?.linkedin, entity.socialLinks?.telegram]
    .filter(Boolean);

  const base = {
    '@context': 'https://schema.org',
    '@type': entity.type === 'person' ? 'Person' : 'Organization',
    name: entity.name,
    url: pageUrl,
  };
  if (entity.description) base.description = entity.description;
  if (entity.coverImage || entity.logo) base.image = resolveImageUrl(entity.coverImage || entity.logo);
  if (sameAs.length > 0) base.sameAs = sameAs;
  if (entity.country) base.areaServed = entity.country;
  if (entity.type !== 'person' && entity.yearFounded) base.foundingDate = String(entity.yearFounded);
  return base;
}

export function breadcrumbSchema(items) {
  // items: [{ name, url }]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Person schema — accepts either a plain name string (legacy bylines) or a
 * full author object with slug/bio/socials/avatar.
 *
 * When given a full author, emits url pointing at their /authors/[slug] page
 * plus sameAs for their public socials, which is what E-E-A-T signals depend on.
 */
export function personSchema(author) {
  if (!author) {
    return { '@type': 'Person', name: SITE_NAME, url: `${SITE_URL}/about` };
  }

  if (typeof author === 'string') {
    return { '@type': 'Person', name: author, url: `${SITE_URL}/about` };
  }

  const sameAs = [author.twitter, author.linkedin, author.website]
    .filter(Boolean);

  const schema = {
    '@type': 'Person',
    name: author.name,
    url: author.slug ? `${SITE_URL}/authors/${author.slug}` : `${SITE_URL}/about`,
  };
  if (author.role) schema.jobTitle = author.role;
  if (author.bio) schema.description = author.bio;
  if (author.avatar) schema.image = resolveImageUrl(author.avatar);
  if (sameAs.length > 0) schema.sameAs = sameAs;
  return schema;
}


/** Path of an article's featured photo served from our own domain. */
export function articlePhotoPath(post) {
  if (!post?.image) return null;
  const s = encodeURIComponent(String(post.slug || post.id));
  return `/news/${s}/${s}.jpg`;
}

export function articlePhotoUrl(post) {
  const path = articlePhotoPath(post);
  return path ? `${SITE_URL}${path}` : null;
}

/**
 * When an article was published, as precisely as we know it. `date` is a
 * day ("2026-10-12") chosen in the editor; `publishedAt` is the moment it
 * first went live (recorded since Dec 2026) and `createdAt` the moment it was
 * first saved. Use the real moment when it falls on (about) the same day, so
 * search engines see the real publish time instead of midnight; otherwise
 * trust the editor's date (e.g. a backdated story).
 */
export function articlePublishedAt(post) {
  const valid = (d) => d && !Number.isNaN(d.getTime());
  const published = post?.publishedAt ? new Date(post.publishedAt) : null;
  const created = post?.createdAt ? new Date(post.createdAt) : null;
  const day = post?.date ? new Date(post.date) : null;
  const near = (d) => Math.abs(d - day) <= 36 * 60 * 60 * 1000;
  if (valid(day)) {
    if (valid(published) && near(published)) return published;
    if (valid(created) && near(created)) return created;
    return day;
  }
  if (valid(published)) return published;
  if (valid(created)) return created;
  return null;
}

/**
 * The publish date as shown on the article page: the same moment as
 * datePublished in the structured data, as a calendar day in West Africa
 * Time (most readers are in Nigeria). Google compares the visible date with
 * datePublished, so they must agree. Showing the editor's `date` field
 * instead put a story that went live at 00:24 UTC on 22 Oct on the page as
 * "October 21".
 */
export function articleDisplayDate(post) {
  const at = articlePublishedAt(post);
  if (!at) return null;
  return {
    iso: at.toISOString(),
    label: at.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Africa/Lagos' }),
  };
}

export function newsArticleSchema(post, author, entities = []) {
  const pageUrl = `${SITE_URL}/news/${post.slug || post.id}`;
  const imageUrl = resolveImageUrl(post.image);
  const published = (articlePublishedAt(post) || new Date()).toISOString();
  const modifiedRaw = post.updatedAt ? new Date(post.updatedAt).toISOString() : published;
  const modified = modifiedRaw < published ? published : modifiedRaw;

  // Prefer a resolved author object; fall back to the legacy string byline.
  const authorSchema = author
    ? personSchema(author)
    : personSchema(post.author || post.authorName);

  const wordCount = post.content
    ? String(post.content).replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length
    : undefined;

  // Emit the article's tags as schema keywords — a direct signal that helps the
  // article surface when someone searches those terms.
  const keywords = Array.isArray(post.tags) && post.tags.length > 0
    ? post.tags.join(', ')
    : (typeof post.tags === 'string' && post.tags ? post.tags : undefined);

  // Map linked directory entities to schema objects. sameAs pointing at the
  // organisation's own website is what lets Google and answer engines connect
  // this mention to the real-world entity.
  const entitySubjects = (entities || [])
    .filter((e) => e && e.name)
    .map((e) => {
      const isPerson = e.type === 'person';
      const node = {
        '@type': isPerson ? 'Person' : 'Organization',
        name: e.name,
        '@id': `${SITE_URL}/directory/${e.slug}`,
        url: `${SITE_URL}/directory/${e.slug}`,
      };
      if (e.website) node.sameAs = [e.website];
      if (e.description) node.description = e.description;
      return node;
    });

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    // Two images of the featured photo: the 1200x630 crop served by
    // /news/<slug>/og.jpg (dimensions are exact — the route resizes to them),
    // and the full-size original (no dimensions declared, because the stored
    // file's real size isn't known here). Google picks the best fit for each
    // surface. Previously the original was declared as 1200x630, which was wrong.
    // Both images are on our own domain: the 1200x630 social crop and the
    // full-width photo with a descriptive filename (no Firebase token links).
    image: imageUrl
      ? [
          { '@type': 'ImageObject', url: `${pageUrl}/og.jpg`, width: 1200, height: 630 },
          articlePhotoUrl(post),
        ]
      : undefined,
    datePublished: published,
    dateModified: modified,
    author: [authorSchema],
    publisher: { '@id': `${SITE_URL}/#organization` },
    description: post.excerpt,
    articleSection: post.category,
    keywords,
    inLanguage: 'en',
    isAccessibleForFree: true,
    license: CONTENT_LICENSE_URL,
    wordCount,
    // Tells voice assistants and AI answer engines which parts of the page are
    // the best candidates to read aloud as a spoken answer.
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '.article-body'],
    },
    // The organisations, projects and people this article covers, as resolved
    // directory entities rather than plain text. This is the strongest AEO
    // signal available here: it tells an answer engine that "Tando" in this
    // article is a specific named organisation with its own profile page and
    // website, not an ambiguous word. `about` is the primary subject; the rest
    // are `mentions`.
    about: entitySubjects.length > 0 ? entitySubjects[0] : undefined,
    mentions: entitySubjects.length > 1 ? entitySubjects.slice(1) : undefined,
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
  };
}

export function faqSchema(faqs) {
  // faqs: [{ question, answer }]
  if (!faqs || faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

/** PodcastSeries — the series-level entity for the /podcast hub page. */
export function podcastSeriesSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'PodcastSeries',
    name: 'Bitcoin Africa Story Podcast',
    url: `${SITE_URL}/podcast`,
    description:
      'Conversations with the merchants, builders, and communities putting Bitcoin to work across Africa.',
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: 'en',
    license: CONTENT_LICENSE_URL,
  };
}

export function podcastEpisodeSchema(episode) {
  return {
    '@context': 'https://schema.org',
    '@type': 'PodcastEpisode',
    name: episode.title,
    url: episode.url,
    datePublished: episode.date ? new Date(episode.date).toISOString() : undefined,
    description: episode.description,
    license: CONTENT_LICENSE_URL,
    associatedMedia: episode.audioUrl
      ? { '@type': 'MediaObject', contentUrl: episode.audioUrl }
      : undefined,
    partOfSeries: {
      '@type': 'PodcastSeries',
      name: 'Bitcoin Africa Story Podcast',
      url: `${SITE_URL}/podcast`,
    },
  };
}

export function eventSchema(event) {
  if (!event) return null;
  const pageUrl = `${SITE_URL}/events/${event.id}`;
  const isVirtual = event.format === 'virtual';

  // Firestore stores date as e.g. "2026-02-04" and time as free text ("6:00 PM").
  // Schema.org wants ISO-8601; fall back to date-only if time isn't parseable.
  let startDate;
  if (event.date) {
    const parsed = new Date(`${event.date} ${event.time || ''}`.trim());
    startDate = Number.isNaN(parsed.getTime())
      ? new Date(event.date).toISOString()
      : parsed.toISOString();
  }

  const location = isVirtual
    ? {
        '@type': 'VirtualLocation',
        url: event.registrationUrl || pageUrl,
      }
    : {
        '@type': 'Place',
        name: event.venue || event.city || 'Venue to be announced',
        address: {
          '@type': 'PostalAddress',
          streetAddress: event.address || undefined,
          addressLocality: event.city || undefined,
        },
      };

  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.eventName,
    description: event.description,
    startDate,
    eventAttendanceMode: isVirtual
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location,
    image: event.banner ? [resolveImageUrl(event.banner)] : undefined,
    url: pageUrl,
    organizer: { '@id': `${SITE_URL}/#organization` },
    offers: event.registrationUrl
      ? {
          '@type': 'Offer',
          url: event.registrationUrl,
          price: '0',
          priceCurrency: 'NGN',
          availability: 'https://schema.org/InStock',
        }
      : undefined,
  };
}

export function courseSchema(program) {
  if (!program) return null;
  return {
    '@type': 'Course',
    name: program.title,
    description: program.description,
    url: program.link || `${SITE_URL}/education`,
    provider: { '@id': `${SITE_URL}/#organization` },
    isAccessibleForFree: true,
    inLanguage: 'en',
  };
}

// Wraps a list of Course schemas for the Education page.
export function courseListSchema(programs) {
  const courses = (programs || []).map(courseSchema).filter(Boolean);
  if (courses.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Free Bitcoin Education Programs',
    itemListElement: courses.map((course, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: course,
    })),
  };
}

// Wraps podcast episodes as an ItemList for the News page.
export function podcastListSchema(episodes) {
  const eps = (episodes || []).map((ep) => {
    const schema = podcastEpisodeSchema(ep);
    delete schema['@context'];
    return schema;
  });
  if (eps.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Bitcoin Africa Story Podcast Episodes',
    itemListElement: eps.map((ep, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: ep,
    })),
  };
}

/**
 * ProfilePage schema for /authors/[slug]. Wraps the Person and links to all
 * of their published articles so Google understands the page is an author hub.
 */
export function authorProfileSchema(author, articles = []) {
  if (!author) return null;
  const personObj = personSchema(author);
  delete personObj['@context'];

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: personObj,
    hasPart: articles.slice(0, 20).map((a) => ({
      '@type': 'NewsArticle',
      headline: a.title,
      url: `${SITE_URL}/news/${a.slug || a.id}`,
      datePublished: a.date ? new Date(a.date).toISOString() : undefined,
    })),
  };
}

// Render helper: turns any schema object into a <script> tag payload.
// Strips the @context key so a full schema object can be nested inside a
// list without repeating context declarations (invalid per JSON-LD).
function stripContext(schema) {
  if (!schema) return schema;
  const { '@context': _context, ...rest } = schema;
  return rest;
}

/**
 * CollectionPage + ItemList for the /directory hub. Tells crawlers and AI
 * engines what the directory contains as one structured unit, complementing
 * the per-entity schema already on each profile page.
 */
export function entityListSchema(entities = []) {
  if (entities.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Bitcoin Africa Directory',
    description:
      'A directory of Bitcoin communities, organizations, and projects across Africa, verified by Bitcoin Africa Story reporters.',
    url: `${SITE_URL}/directory`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: entities.length,
      itemListElement: entities.map((entity, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: stripContext(directoryEntitySchema(entity)),
      })),
    },
  };
}

/** ItemList of Event for the /events listing page. */
export function eventListSchema(events = []) {
  const withSchema = events.map((e) => eventSchema(e)).filter(Boolean);
  if (withSchema.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Bitcoin Events in Africa',
    url: `${SITE_URL}/events`,
    numberOfItems: withSchema.length,
    itemListElement: withSchema.map((schema, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: stripContext(schema),
    })),
  };
}

/** ItemList of Person for the /authors listing page. */
export function personListSchema(authors = []) {
  if (authors.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Bitcoin Africa Story Writers',
    url: `${SITE_URL}/authors`,
    numberOfItems: authors.length,
    itemListElement: authors.map((author, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: personSchema(author),
    })),
  };
}

/** AboutPage — the canonical "what is this organization" signal for AI engines. */
export function aboutPageSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `About ${SITE_NAME}`,
    url: `${SITE_URL}/about`,
    mainEntity: stripContext(organizationSchema()),
  };
}

/** ContactPage schema for /contact. */
export function contactPageSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Contact ${SITE_NAME}`,
    url: `${SITE_URL}/contact`,
    mainEntity: stripContext(organizationSchema()),
  };
}

/**
 * Main navigation as SiteNavigationElement nodes.
 *
 * Mirrors the links in Header.jsx. This tells search and answer engines which
 * pages are the site's primary sections. NOTE: Google chooses the "sitelinks"
 * shown under a brand search result on its own; no markup can force them. This
 * is a supporting signal alongside clear internal links, unique page titles and
 * descriptions, and breadcrumbs. Keep it in sync with the Header nav.
 */
export const MAIN_NAV = [
  { name: 'News', path: '/news' },
  { name: 'Education', path: '/education' },
  { name: 'Events', path: '/events' },
  { name: 'Writers', path: '/authors' },
  { name: 'Directory', path: '/directory' },
  { name: 'Podcast', path: '/podcast' },
  { name: 'Resources', path: '/resources' },
  { name: 'FAQ', path: '/faq' },
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

export function siteNavigationSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': MAIN_NAV.map((item) => ({
      '@type': 'SiteNavigationElement',
      '@id': `${SITE_URL}/#nav-${item.path.replace('/', '')}`,
      name: item.name,
      url: `${SITE_URL}${item.path}`,
    })),
  };
}

export function jsonLdScript(schema) {
  return { __html: JSON.stringify(schema) };
}

export { SITE_URL, SITE_NAME, LOGO_URL };

// ─────────────────────────────────────────────────────────────
// VideoObject schema — lets Google show a video thumbnail beside
// our result in normal search and consider the page for the Videos
// tab. Works for both the education videos (bitcoin_videos) and the
// podcast episodes, since both are YouTube-hosted.
// ─────────────────────────────────────────────────────────────

// Pull the YouTube video id out of any of the common URL shapes
// (watch?v=, youtu.be/, /embed/, /shorts/) so we can build canonical
// embed + thumbnail URLs even when the stored link varies.
export function youtubeId(url) {
  if (!url) return null;
  const patterns = [
    /[?&]v=([\w-]{11})/,
    /youtu\.be\/([\w-]{11})/,
    /\/embed\/([\w-]{11})/,
    /\/shorts\/([\w-]{11})/,
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m) return m[1];
  }
  return null;
}

// Convert "12:45" or "1:02:30" style durations into ISO-8601 (PT12M45S),
// which is what schema.org duration expects. Returns undefined if absent.
function isoDuration(raw) {
  if (!raw || typeof raw !== 'string') return undefined;
  const parts = raw.split(':').map((n) => parseInt(n, 10));
  if (parts.some(Number.isNaN)) return undefined;
  let h = 0, m = 0, s = 0;
  if (parts.length === 3) [h, m, s] = parts;
  else if (parts.length === 2) [m, s] = parts;
  else if (parts.length === 1) [s] = parts;
  else return undefined;
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s ? `${s}S` : ''}` || undefined;
}

/**
 * VideoObject for an education video (bitcoin_videos record).
 * Falls back to YouTube's own thumbnail if no custom one was uploaded.
 */
export function educationVideoSchema(video, pageUrl = `${SITE_URL}/education`) {
  if (!video) return null;
  const id = youtubeId(video.embedUrl);
  // resolveImageUrl returns null for unusable values (data: URIs and other
  // non-http schemes), so fall through to YouTube's own thumbnail in that
  // case too — not only when thumbnailUrl is absent entirely.
  const thumbnail =
    (video.thumbnailUrl ? resolveImageUrl(video.thumbnailUrl) : null) ||
    (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined);

  // uploadDate is REQUIRED by Google for VideoObject — an item without it is
  // rejected outright rather than degraded. Older bitcoin_videos records
  // predate the createdAt field, so fall back to updatedAt, then to the
  // record's own id-embedded timestamp if present, and finally to the epoch
  // start. A slightly wrong date still validates and can be corrected by
  // editing the record; a missing one makes the video ineligible entirely.
  const rawDate =
    video.createdAt ?? video.updatedAt ?? video.date ?? null;
  const uploadDate = rawDate
    ? new Date(rawDate?.seconds ? rawDate.seconds * 1000 : rawDate).toISOString()
    : new Date(0).toISOString();

  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description || video.title,
    thumbnailUrl: thumbnail ? [thumbnail] : undefined,
    uploadDate,
    duration: isoDuration(video.duration),
    embedUrl: id ? `https://www.youtube.com/embed/${id}` : video.embedUrl,
    contentUrl: id ? `https://www.youtube.com/watch?v=${id}` : video.embedUrl,
    publisher: { '@id': `${SITE_URL}/#organization` },
    isFamilyFriendly: true,
    inLanguage: 'en',
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
  };
}

/**
 * VideoObject for a podcast episode (YouTube video). An episode can validly
 * carry both PodcastEpisode and VideoObject markup, so this runs alongside
 * the existing podcast schema rather than replacing it.
 */
export function podcastVideoSchema(episode) {
  if (!episode) return null;
  const id = youtubeId(episode.url);
  const thumbnail =
    (episode.image ? resolveImageUrl(episode.image) : null) ||
    (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined);
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: episode.title,
    description: episode.description || episode.title,
    thumbnailUrl: thumbnail ? [thumbnail] : undefined,
    // Required by Google — see educationVideoSchema above. An episode with no
    // date would otherwise be silently rejected as an invalid rich result.
    uploadDate: episode.date
      ? new Date(episode.date).toISOString()
      : new Date(0).toISOString(),
    embedUrl: id ? `https://www.youtube.com/embed/${id}` : episode.url,
    contentUrl: episode.url,
    publisher: { '@id': `${SITE_URL}/#organization` },
    isFamilyFriendly: true,
    inLanguage: 'en',
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/podcast` },
  };
}
