import Link from 'next/link';
import { Mail } from 'lucide-react';
import SubscribeForm from '@/components/SubscribeForm';
import BlinkSubscribeWidget from '@/components/BlinkSubscribeWidget';

export const revalidate = 300;

export const metadata = {
  title: 'Subscribe',
  description:
    'Get every Bitcoin Africa Story article by email. Reporting on Bitcoin adoption, communities, merchants, and education across Africa.',
  alternates: { canonical: 'https://www.bitcoinafricastory.com/subscribe' },
};

export default function SubscribePage() {
  return (
    <div className="nl pt-16">
      <section className="max-w-[640px] mx-auto px-4 sm:px-6 pt-8 sm:pt-14 text-center">
        <span className="nl-ico mx-auto" aria-hidden="true"><Mail size={20} /></span>
        <h1 className="nl-h1 mt-4">Our stories, in your inbox</h1>
        <p className="nl-sub sm:!text-[17px] mt-2">Bitcoin across Africa: adoption, communities, merchants and education. Free, when we publish.</p>
        <div className="mt-6 sm:mt-7"><SubscribeForm /></div>
      </section>

      <section className="max-w-[880px] mx-auto px-4 sm:px-6 pt-14 sm:pt-16 pb-16 sm:pb-20" aria-labelledby="member-h">
        <div className="text-center max-w-lg mx-auto mb-6">
          <h2 id="member-h" className="nl-h2">Or fund the reporting</h2>
          <p className="nl-sub mt-2">We&rsquo;re independent and reader-funded. A monthly membership in sats pays for travel to the communities we cover.</p>
        </div>
        <BlinkSubscribeWidget />
        <p className="nl-text2 text-[15px] text-center mt-8">
          Prefer a one-time gift?{' '}
          <Link href="/donate" className="font-semibold underline decoration-[var(--nl-y)] decoration-2 underline-offset-4">See where every sat goes</Link>
        </p>
      </section>
    </div>
  );
}
