import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getNewsBySlug, getAllSlugs, getAllNews } from '@/lib/news';
import {
  newsArticleSchema,
  breadcrumbSchema,
  faqSchema,
  resolveImageUrl,
  jsonLdScript,
  SITE_URL,
  articlePhotoPath,
  articlePublishedAt,
  articleDisplayDate,
} from '@/lib/schema';
import { computeReadingTime, deriveKeyTakeaways, getFaqs, addHeadingIds, extractHeadings, preventHyphenBreaks, normalizeNonBreakingSpaces, sanitizeArticleHtml, addMissingImageAlts } from '@/lib/article-content';
import { resolveArticleAuthor } from '@/lib/authors';
import { getEntitiesBySlugs } from '@/lib/entities';
import { ArrowLeft, Plus, Zap } from 'lucide-react';
import ShareButtons, { ShareButton } from '@/components/ShareButtons';
import UiAvatar from '@/components/ui/Avatar';
import BlinkDonateButton from '@/components/BlinkDonateButton';
import ZapWriterButton from '@/components/ZapWriterButton';

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    const slugs = await getAllSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch (err) {
    console.warn('generateStaticParams: could not fetch slugs', err);
    return [];
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getNewsBySlug(slug);
  if (!post) return {};

  const pageUrl = `${SITE_URL}/news/${post.slug || post.id}`;
  // Social preview served from our own domain via /og.jpg — a clean path with
  // a real file extension and a small JPEG. Pointing og:image straight at the
  // Firebase URL worked for Telegram but not WhatsApp, which dislikes query
  // strings, missing extensions and large files.
  const imageUrl = post.image
    ? `${pageUrl}/og.jpg`
    : `${SITE_URL}/assets/og-image.jpg`;

  return {
    title: post.seoTitle || post.title,
    description: post.metaDescription || post.excerpt,
    keywords: post.focusKeywords || undefined,
    alternates: { canonical: post.canonicalUrl || pageUrl },
    authors: [{ name: post.author || post.authorName || 'Bitcoin Africa Story' }],
    openGraph: {
      type: 'article',
      url: pageUrl,
      title: post.seoTitle || post.title,
      description: post.metaDescription || post.excerpt,
      // Declaring dimensions matters for WhatsApp in particular: without them
      // it often falls back to a small thumbnail or skips the image entirely.
      // Featured images are compressed to 1600px wide on upload, so this
      // 1.91:1 crop is what the scraper will actually render.
      images: imageUrl
        ? [{ url: imageUrl, width: 1200, height: 630, alt: post.imageAlt || post.title }]
        : undefined,
      siteName: 'Bitcoin Africa Story',
      publishedTime: articlePublishedAt(post)?.toISOString(),
      modifiedTime: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
      authors: [post.author || post.authorName || 'Bitcoin Africa Story'],
      section: post.category,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seoTitle || post.title,
      description: post.metaDescription || post.excerpt,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

// Falls back to the writer's initial if the photo is missing or fails to load.
function Avatar({ src, name, size = 48 }) {
  return <UiAvatar src={src} name={name} size={size} className="nl-av !bg-none !bg-[var(--nl-soft)] rounded-full !w-full !h-full" />;
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getNewsBySlug(slug);
  if (!post) notFound();

  const pageUrl = `${SITE_URL}/news/${post.slug || post.id}`;
  // Full-width hero photo, served from our own domain with a descriptive
  // filename (/news/<slug>/<slug>.jpg) so it is the same image Google Images
  // sees in the sitemap and structured data. NOT the cropped /og.jpg card.
  const imageUrl = articlePhotoPath(post) || resolveImageUrl(post.image);
  const readingTime = computeReadingTime(post.content, post.readTime);
  // Same moment as datePublished in the JSON-LD, so the two always agree.
  const shownDate = articleDisplayDate(post);
  const keyTakeaways = deriveKeyTakeaways(post);
  const faqs = post.showFaqs ? getFaqs(post) : [];
  const contentWithIds = addMissingImageAlts(
    sanitizeArticleHtml(preventHyphenBreaks(addHeadingIds(normalizeNonBreakingSpaces(post.content)))),
    // Fallback description for body images inserted without alt text.
    `${post.title} — photo`
  );
  const headings = extractHeadings(post.content);

  const allNews = await getAllNews();
  const relatedPosts = allNews
    .filter((p) => p.id !== post.id && p.category === post.category)
    .slice(0, 3);

  // Resolve full author record (handles both authorId-linked articles and
  // legacy string bylines). Powers the footer card and Person schema.
  const author = await resolveArticleAuthor(post);
  const mentionedEntities = await getEntitiesBySlugs(post.linkedEntityIds || []);

  const breadcrumbs = [
    { name: 'Home', url: SITE_URL },
    { name: 'News', url: `${SITE_URL}/news` },
    { name: post.category || 'Story', url: post.category ? `${SITE_URL}/news/category/${encodeURIComponent(post.category.toLowerCase())}` : `${SITE_URL}/news` },
    { name: post.title, url: pageUrl },
  ];

  const schemas = [
    newsArticleSchema(post, author, mentionedEntities),
    breadcrumbSchema(breadcrumbs),
    faqSchema(faqs),
  ].filter(Boolean);

  // Absolute URL used by BOTH the desktop sidebar share buttons and the
  // mobile/tablet share bar.
  const articleShareUrl = `${
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : SITE_URL
  }/news/${post.slug || slug}`;

  const authorName = author?.name || post.author || post.authorName || '';
  const authorHref = author?.slug && !author.isLegacy ? `/authors/${author.slug}` : null;
  const initials = authorName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const categoryHref = post.category ? `/news/category/${encodeURIComponent(post.category.toLowerCase())}` : '/news';
  const toc = headings.filter((h) => h.level === 'h2');
  const firstName = authorName.split(' ')[0];

  return (
    <div className="nl pt-16">
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
      ))}

      <article className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-16 sm:pb-20">
        {/* Visible trail (matches the breadcrumb schema) */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-sm font-semibold nl-mute">
          <Link href="/news" className="nl-link !text-sm !font-semibold"><ArrowLeft size={16} /> News</Link>
          {post.category && (<><span aria-hidden="true">/</span><Link href={categoryHref} className="hover:text-[var(--nl-ink)]">{post.category}</Link></>)}
        </nav>

        <header className="max-w-[900px] mt-2">
          <h1 className="text-[28px] sm:text-[44px] leading-[1.1] tracking-[-0.03em] mt-1 sm:mt-2">{post.title}</h1>
          {post.excerpt && <p className="nl-text2 text-[17px] sm:text-xl leading-normal mt-3 sm:mt-3.5">{post.excerpt}</p>}
          <div className="flex items-center justify-between gap-x-4 sm:gap-x-6 mt-5 sm:mt-6 py-4 border-y border-[var(--nl-line)]">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="block w-14 h-14 sm:w-16 sm:h-16 flex-none"><Avatar src={author?.avatar} name={authorName} size={64} /></span>
              <span className="min-w-0">
                {authorHref ? <Link href={authorHref} className="block font-semibold text-base sm:text-[17px] hover:underline">{authorName}</Link> : <b className="block text-base sm:text-[17px]">{authorName}</b>}
                <span className="nl-meta">
                  <time dateTime={shownDate?.iso}>{shownDate?.label || ''}</time>
                  <span>{readingTime}</span>
                  {post.location && <span>{post.location}</span>}
                </span>
              </span>
            </div>
            {/* Phones: one Share button here, the full row after the story */}
            <span className="sm:hidden flex-none"><ShareButton title={post.title} url={articleShareUrl} /></span>
            <span className="hidden sm:block flex-none"><ShareButtons title={post.title} url={articleShareUrl} /></span>
          </div>
        </header>

        {imageUrl && (
          <figure className="mt-5 sm:mt-7 -mx-4 sm:mx-0">
            <Image
              src={imageUrl}
              alt={post.imageAlt || post.title}
              width={1200}
              height={675}
              priority
              sizes="(min-width: 1280px) 1232px, 100vw"
              className="w-full aspect-video sm:aspect-auto sm:h-auto sm:max-h-[560px] object-cover sm:rounded-[20px]"
            />
            {post.imageCaption && <figcaption className="nl-mute text-[13px] mt-2.5 px-4 sm:px-0">{post.imageCaption}</figcaption>}
          </figure>
        )}

        <div className="flex flex-wrap gap-x-16 gap-y-10 mt-8 sm:mt-10">
          <div className="flex-[999_1_620px] min-w-0 max-w-[760px]">
            {keyTakeaways.length > 0 && (
              <div id="key-takeaways" className="nl-soft !border-0 px-[18px] py-4 sm:px-[26px] sm:py-[22px] mb-7 scroll-mt-24">
                <h2 className="text-[15px] sm:text-[17px] mb-2">Key takeaways</h2>
                <ul className="list-disc pl-5 text-[15px] sm:text-base leading-relaxed space-y-2">
                  {keyTakeaways.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
            )}

            <div className="article-body" dangerouslySetInnerHTML={{ __html: contentWithIds }} />

            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 mt-8 sm:mt-10 py-4 border-y border-[var(--nl-line)]">
              <b className="text-base">Share this story</b>
              <ShareButtons title={post.title} url={articleShareUrl} />
            </div>

            {faqs.length > 0 && (
              <section className="mt-10" aria-labelledby="faq-h">
                <h2 id="faq-h" className="text-2xl mb-4">Questions</h2>
                <div className="flex flex-col gap-2.5">
                  {faqs.map((f, i) => (
                    <details key={i} className="nl-faq" open={i === 0}>
                      <summary>{f.question}<span className="pm" aria-hidden="true"><Plus size={16} /></span></summary>
                      <p>{f.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Reader tipping, with the writer's own Blink username when they
                have one, otherwise the publication account. */}
            <section id="tip-writer" tabIndex={-1} className="nl-hero !rounded-[20px] mt-8 p-5 sm:p-7 scroll-mt-28 outline-none" aria-labelledby="tip-h">
              <div className="flex items-center gap-3">
                <span className="nl-av !bg-[var(--nl-y)] !text-[#111]">{(author?.blinkUsername && initials) || <Zap size={22} fill="currentColor" aria-hidden="true" />}</span>
                <span>
                  <h2 id="tip-h" className="text-lg">{author?.blinkUsername && firstName ? `Zap ${firstName} for this story` : 'Zap Bitcoin Africa Story'}</h2>
                  <span className="nl-sub !text-sm">
                    {author?.blinkUsername ? 'Sats go straight to the writer over Lightning.' : 'Sats over Lightning keep the reporting independent.'}
                  </span>
                </span>
              </div>
              <div className="mt-5">
                <BlinkDonateButton username={author?.blinkUsername || 'bitcoin_africa_story'} defaultAmount={1000} />
              </div>
            </section>

            <ZapWriterButton writerName={author?.blinkUsername ? authorName : ''} />

            {authorName && (
              <div className="nl-card flex flex-wrap items-center gap-4 p-5 mt-5">
                <span className="block w-14 h-14 flex-none"><Avatar src={author?.avatar} name={authorName} size={56} /></span>
                <span className="flex-1 min-w-[200px]">
                  <b className="block text-[17px]">{authorName}</b>
                  {(author?.bio || author?.role) && <span className="nl-text2 text-sm line-clamp-3">{author?.bio || author?.role}</span>}
                </span>
                {authorHref && <Link href={authorHref} className="nl-btn2 !min-h-[42px]">All stories</Link>}
              </div>
            )}

            <p className="nl-mute text-sm leading-relaxed mt-6">
              Free to republish under{' '}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="license" className="underline underline-offset-2">CC BY-SA 4.0</a>.
              {' '}Credit Bitcoin Africa Story and the writer, and link back to this page.{' '}
              <Link href="/terms#licence" className="underline underline-offset-2">How to reuse our work</Link>
            </p>
          </div>

          <aside className="flex-[1_1_300px] min-w-0 flex flex-col gap-5 lg:sticky lg:top-24 self-start">
            {toc.length > 2 && (
              <nav className="nl-card p-5 hidden lg:block" aria-label="In this story">
                <b className="block text-[15px] mb-2">In this story</b>
                {keyTakeaways.length > 0 && <a href="#key-takeaways" className="block py-2 pl-3.5 border-l-2 border-[var(--nl-y)] text-sm font-semibold">Key takeaways</a>}
                {toc.map((h) => (
                  <a key={h.id} href={`#${h.id}`} className="block py-2 pl-3.5 border-l-2 border-[var(--nl-line)] text-sm nl-text2 hover:text-[var(--nl-ink)]">{h.text}</a>
                ))}
              </nav>
            )}
            {mentionedEntities.length > 0 && (
              <div className="nl-card p-5">
                <b className="block text-[15px] mb-1">In the directory</b>
                <div className="nl-divide">
                  {mentionedEntities.map((e) => (
                    <Link key={e.slug} href={`/directory/${e.slug}`} className="block py-3 text-[15px] font-semibold leading-snug hover:underline decoration-[var(--nl-y)] decoration-2 underline-offset-4">
                      {e.name}
                      <small className="block nl-mute text-[13px] font-medium mt-0.5">{[e.type, e.country].filter(Boolean).join(' · ')}</small>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        {relatedPosts.length > 0 && (
          <section className="mt-14 sm:mt-[72px]" aria-labelledby="more-h">
            <div className="flex items-end justify-between gap-4 mb-4 sm:mb-5">
              <h2 id="more-h" className="text-[22px] sm:text-[28px] leading-tight">More in {post.category}</h2>
              <Link href={categoryHref} className="nl-btn2 !min-h-[42px] hidden sm:inline-flex">All {post.category} stories</Link>
            </div>
            <div className="grid gap-3 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((rp) => {
                const img = resolveImageUrl(rp.image);
                return (
                  <Link key={rp.id} href={`/news/${rp.slug || rp.id}`} className="nl-card nl-hover overflow-hidden flex sm:block items-center">
                    <span className="relative block flex-none nl-img w-24 h-20 m-3 mr-0 rounded-[10px] overflow-hidden sm:m-0 sm:rounded-none sm:w-auto sm:h-[190px]">
                      {img && <Image src={img} alt={rp.imageAlt || rp.title} fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 96px" className="object-cover" />}
                    </span>
                    <span className="block p-3 sm:p-[18px]">
                      <b className="nl-title block text-[15px] sm:text-[17px] leading-snug">{rp.title}</b>
                      <span className="nl-meta mt-1.5 sm:mt-2"><span>{computeReadingTime(rp.content, rp.readTime)}</span></span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
