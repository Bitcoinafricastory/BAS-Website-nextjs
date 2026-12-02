import Link from 'next/link';
import { ArrowRight, BookOpen, Users, Mic, TrendingUp } from 'lucide-react';

const PILLARS = [
  { title: 'Education', text: 'Practical Bitcoin training for schools, youth, and merchants', Icon: BookOpen },
  { title: 'Storytelling', text: 'Real stories of Bitcoin adoption across Africa', Icon: Mic },
  { title: 'Community development', text: 'Building sustainable Bitcoin circular economies', Icon: Users },
  { title: 'Research and insights', text: 'Studying adoption patterns to guide our programs', Icon: TrendingUp },
];

export default function Mission() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div>
          <h2 className="nl-h2">Spreading Bitcoin adoption across Africa</h2>
          <p className="nl-text2 text-base sm:text-lg leading-relaxed mt-4">
            To accelerate Bitcoin adoption in Africa through education, community empowerment,
            grassroots initiatives, and storytelling, all aimed at making Bitcoin practical for everyday
            Africans.
          </p>
          <Link href="/about" className="nl-btn2 mt-6">Read our full story <ArrowRight size={18} /></Link>
        </div>
        {/* Hidden below lg: on a phone these four cards push the section's
            message and button far down the page. The About page covers them. */}
        <ul className="hidden lg:grid grid-cols-2 gap-4">
          {PILLARS.map(({ title, text, Icon }) => (
            <li key={title} className="nl-card p-6">
              <span className="nl-ico" aria-hidden="true"><Icon size={20} /></span>
              <h3 className="text-lg mt-4">{title}</h3>
              <p className="nl-mute text-[15px] mt-1">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
