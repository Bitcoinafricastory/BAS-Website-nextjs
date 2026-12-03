import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ShareStory from '../news/ShareStory';
import { SITE_URL } from '@/lib/schema';

export const metadata = {
  title: 'Share your story',
  description: 'Using or building with Bitcoin in your community in Africa? Send us your story, event or project. A reporter reads every submission.',
  alternates: { canonical: `${SITE_URL}/share` },
};

export default function SharePage() {
  return (
    <div className="nl pt-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 sm:pb-20">
        <h1 className="nl-h1">Share your story</h1>
        <p className="nl-sub sm:!text-[17px] mt-1.5">Using or building with Bitcoin in your community? Tell us. A reporter reads every submission before anything is published.</p>

        <div className="grid gap-2.5 grid-cols-1 sm:grid-cols-3 mt-6">
          <a href="#share" className="nl-opt on items-center !font-semibold"><span className="nl-dot" aria-hidden="true" />A story</a>
          <Link href="/events#submit" className="nl-opt items-center justify-between !font-semibold">An event <ArrowRight size={16} className="nl-mute" /></Link>
          <Link href="/directory#add" className="nl-opt items-center justify-between !font-semibold">A project <ArrowRight size={16} className="nl-mute" /></Link>
        </div>

        <div className="mt-5"><ShareStory standalone /></div>
        <p className="nl-meta mt-3.5">We reply to every submission. Not every story is published.</p>
      </div>
    </div>
  );
}
