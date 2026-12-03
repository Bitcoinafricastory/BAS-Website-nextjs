import ContactForm from '@/components/ContactForm';

const CHANNELS = [
  { label: 'Email', note: 'bitcoinafricastory@proton.me', href: 'mailto:bitcoinafricastory@proton.me' },
  { label: 'X', note: '@btcafricastory', href: 'https://x.com/btcafricastory' },
  { label: 'Telegram', note: 'Join the community chat', href: 'https://t.me/+KirVlW8gMMtlNDI8' },
  { label: 'Nostr', note: 'Follow on Primal', href: 'https://primal.net/p/nprofile1qqs0tmrphute79adfe4r3h8qdkdgqw3fz9244238x2ss53lmhft3jug4hhw4r' },
];

export default function ContactContent() {
  return (
    <div className="nl pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 sm:pb-20">
        <h1 className="nl-h1">Contact us</h1>
        <p className="nl-sub sm:!text-[17px] mt-1.5">Questions, corrections, stories or partnerships. We reply within 24 to 48 hours.</p>
        <div className="flex flex-wrap gap-x-12 gap-y-6 mt-6 sm:mt-8">
          <div className="flex-[999_1_560px] min-w-0"><ContactForm /></div>
          <aside className="flex-[1_1_320px] min-w-0 flex flex-col gap-4">
            <div className="nl-card nl-divide px-5 py-1.5">
              {CHANNELS.map((c) => (
                <a key={c.label} href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
                  className="block py-3.5 text-[15px] font-semibold hover:underline decoration-[var(--nl-y)] decoration-2 underline-offset-4">
                  {c.label}<small className="block nl-mute text-[13px] font-medium mt-0.5 break-all">{c.note}</small>
                </a>
              ))}
            </div>
            <div className="nl-card p-5"><b className="block text-[15px]">Based in Lagos, Nigeria</b><span className="nl-text2 text-sm">Reporting and teaching across Africa.</span></div>
            <p className="nl-meta">Need it fast? X and Telegram get the quickest reply.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
