import { getFAQs, getAllFAQsFlat } from '@/lib/faq';
import { faqSchema, breadcrumbSchema, jsonLdScript, SITE_URL } from '@/lib/schema';
import { Plus } from 'lucide-react';
import { sanitizeArticleHtml } from '@/lib/article-content';
import Link from 'next/link';

export const revalidate = 300;

export const metadata = {
  title: 'Frequently Asked Questions',
  description:
    "Answers to common questions about Bitcoin Africa Story, an independent media and education platform — our news coverage, education programs, directory, events, podcast, and how to get involved.",
  alternates: { canonical: `${SITE_URL}/faq` },
};

export default async function FAQPage() {
  const [groups, flatFaqs] = await Promise.all([getFAQs(), getAllFAQsFlat()]);

  const breadcrumbs = [
    { name: 'Home', url: SITE_URL },
    { name: 'FAQ', url: `${SITE_URL}/faq` },
  ];
  const schemas = [breadcrumbSchema(breadcrumbs), faqSchema(flatFaqs)].filter(Boolean);

  const slug = (c) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <div className="nl pt-16">
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
      ))}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 sm:pb-20">
        <h1 className="nl-h1">Questions</h1>
        <p className="nl-sub sm:!text-[17px] mt-1.5">About our stories, classes, directory, events and donations.</p>

        {groups.length === 0 ? (
          <p className="nl-card p-10 text-center nl-mute mt-8">Questions are being added. Check back soon.</p>
        ) : (
          <div className="flex flex-wrap gap-x-12 gap-y-6 mt-6 sm:mt-8">
            <nav aria-label="Topics" className="flex-[1_1_220px] min-w-0 w-full lg:w-auto lg:sticky lg:top-24 self-start">
              <div className="nl-scroll !gap-2 -mx-4 px-4 lg:hidden">
                {groups.map(({ category }) => (
                  <a key={category} href={`#${slug(category)}`} className="flex-none min-h-10 px-4 rounded-full border border-[var(--nl-line2)] bg-[var(--nl-card)] text-sm font-medium inline-flex items-center">{category}</a>
                ))}
              </div>
              <div className="hidden lg:block nl-card p-2.5">
                {groups.map(({ category }) => (
                  <a key={category} href={`#${slug(category)}`} className="block px-3.5 py-2.5 rounded-[10px] text-[15px] font-medium hover:bg-[var(--nl-soft)]">{category}</a>
                ))}
              </div>
            </nav>
            <div className="flex-[999_1_640px] min-w-0 flex flex-col gap-7">
              {groups.map(({ category, items }) => (
                <section key={category} id={slug(category)} className="scroll-mt-24" aria-labelledby={`h-${slug(category)}`}>
                  <h2 id={`h-${slug(category)}`} className="text-xl mb-3">{category}</h2>
                  <div className="flex flex-col gap-2.5">
                    {items.map((faq, i) => (
                      <details key={faq.id} className="nl-faq" open={i === 0 && category === groups[0].category}>
                        <summary>{faq.question}<span className="pm" aria-hidden="true"><Plus size={16} /></span></summary>
                        <div className="article-body !max-w-none px-5 pb-5 !text-[15px] [overflow-wrap:anywhere]" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(faq.answer) }} />
                      </details>
                    ))}
                  </div>
                </section>
              ))}
              <div className="nl-card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3.5">
                <b className="text-[17px]">Didn&rsquo;t find your answer?</b>
                <Link href="/contact" className="nl-btn">Contact us</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
