'use client';

// Share row for articles: X, WhatsApp, Telegram and copy link. ShareButton is
// the single button phones get under the headline.
import { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';

const X = () => (<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z" /></svg>);
const WA = () => (<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21l1.7-4.6A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4.2-1.1z" /></svg>);
const TG = () => (<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.3l-3.2 15.1c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1-1 .2-1.5L20.6 2.8c.9-.3 1.6.2 1.3 1.5z" /></svg>);

export default function ShareButtons({ title, url }) {
  const [copied, setCopied] = useState(false);
  const t = encodeURIComponent(title);
  const u = encodeURIComponent(url);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked */ }
  };
  return (
    <div className="flex gap-2" role="group" aria-label="Share this story">
      <a href={`https://x.com/intent/post?text=${t}&url=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X" className="nl-round"><X /></a>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" className="nl-round"><WA /></a>
      <a href={`https://t.me/share/url?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Telegram" className="nl-round"><TG /></a>
      <button type="button" onClick={copy} aria-label={copied ? 'Link copied' : 'Copy link'} className="nl-round">
        {copied ? <Check size={16} /> : <Link2 size={16} />}
      </button>
    </div>
  );
}

// Opens the phone's own share sheet (WhatsApp, Telegram, Messages...). Where
// there isn't one, it copies the link.
export function ShareButton({ title, url }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* share sheet closed, or clipboard blocked */ }
  };
  return (
    <button type="button" onClick={share} className="nl-btn2 nl-sm !px-4">
      {copied ? <Check size={16} aria-hidden="true" /> : <Share2 size={16} aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Copied' : 'Share'}</span>
    </button>
  );
}
