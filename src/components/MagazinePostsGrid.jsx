import Link from 'next/link';
import Image from 'next/image';

// Homepage category block in the BAS New Look: one lead story card plus a
// card of smaller headline rows. Used only on the homepage; /news and other
// listings keep PostsGrid.
const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

export default function MagazinePostsGrid({ posts = [] }) {
  if (!posts.length) return null;
  const [featured, ...rest] = posts;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-4 lg:gap-6 items-start">
      <Link href={`/news/${featured.slug || featured.id}`} className="nl-card nl-hover overflow-hidden flex flex-col">
        <div className="relative aspect-[16/9] nl-img">
          {featured.image && (
            <Image src={featured.image} alt={featured.title} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
          )}
        </div>
        <div className="p-5 sm:p-7">
          <h4 className="nl-title text-xl sm:text-2xl font-semibold leading-snug">{featured.title}</h4>
          {featured.excerpt && <p className="nl-text2 text-[15px] leading-relaxed mt-2 line-clamp-2">{featured.excerpt}</p>}
          <p className="nl-meta mt-3">
            <span>{formatDate(featured.date)}</span>
            {featured.readTime && <span>{featured.readTime}</span>}
          </p>
        </div>
      </Link>

      {rest.length > 0 && (
        <div className="nl-card nl-divide px-4 sm:px-6">
          {rest.map((post, i) => (
            <Link
              key={post.id}
              href={`/news/${post.slug || post.id}`}
              className={`group gap-4 items-center py-4 ${i >= 2 ? 'hidden lg:flex' : 'flex'}`}
            >
              <div className="relative w-24 h-[72px] sm:w-28 sm:h-20 flex-none rounded-[10px] overflow-hidden nl-img">
                {post.image && <Image src={post.image} alt={post.title} fill sizes="112px" className="object-cover" />}
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-[15px] sm:text-base leading-snug line-clamp-3 group-hover:underline decoration-[var(--nl-y)] decoration-2 underline-offset-[3px]">{post.title}</h4>
                <span className="nl-meta mt-1">{formatDate(post.date)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
