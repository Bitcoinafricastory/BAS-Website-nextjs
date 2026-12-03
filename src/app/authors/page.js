import { getActiveAuthors } from '@/lib/authors';
import { SITE_URL, personListSchema, jsonLdScript } from '@/lib/schema';
import Link from 'next/link';
import UiAvatar from '@/components/ui/Avatar';

export const revalidate = 300;

export const metadata = {
  title: 'Our Writers',
  description:
    'Meet the writers behind Bitcoin Africa Story — reporters, educators, and community builders covering Bitcoin adoption across the African continent.',
  alternates: { canonical: `${SITE_URL}/authors` },
};

export default async function AuthorsPage() {
  const authors = await getActiveAuthors();
  const listSchema = personListSchema(authors);

  return (
    <div className="nl pt-16">
      {listSchema && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(listSchema)} />}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 sm:pb-20">
        <h1 className="nl-h1">Our writers</h1>
        <p className="nl-sub sm:!text-[17px] mt-1.5">The people behind Bitcoin Africa Story&rsquo;s reporting.</p>

        {authors.length === 0 ? (
          <p className="nl-card p-10 text-center nl-mute mt-8">No writers yet. Check back soon.</p>
        ) : (
          <div className="grid gap-4 sm:gap-5 mt-6 sm:mt-8 grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))]">
            {authors.map((a) => {
              const first = (a.name || '').split(' ')[0];
              return (
                <Link key={a.id} href={`/authors/${a.slug}`} className="nl-card nl-hover p-5 sm:p-7 flex flex-col gap-3.5">
                  <span className="flex gap-4 items-center">
                    <span className="block w-16 h-16 sm:w-[72px] sm:h-[72px] flex-none"><UiAvatar src={a.avatar} name={a.name} size={72} className="nl-av !bg-none !bg-[var(--nl-soft)] rounded-full !w-full !h-full" /></span>
                    <span className="min-w-0"><b className="nl-title block text-lg sm:text-xl">{a.name}</b>{a.role && <span className="nl-text2 text-sm">{a.role}</span>}</span>
                  </span>
                  {a.bio && <p className="nl-text2 text-[15px] leading-relaxed line-clamp-3">{a.bio}</p>}
                  <span className="nl-btn2 !min-h-[42px] self-start mt-auto">Read {first}&rsquo;s stories</span>
                </Link>
              );
            })}
          </div>
        )}

        <section className="nl-hero !rounded-[24px] mt-10 sm:mt-12 p-6 sm:p-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
          <div className="max-w-[620px]">
            <h2 className="text-2xl sm:text-[26px]">Write for us</h2>
            <p className="nl-sub mt-2">Close to a Bitcoin story in your community? Tell us who you are and what you want to cover.</p>
          </div>
          <Link href="/contact" className="nl-btn w-full sm:w-auto">Get in touch</Link>
        </section>
      </div>
    </div>
  );
}
