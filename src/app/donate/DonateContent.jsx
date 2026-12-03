"use client";

// Donate page in the BAS New Look. The ways to pay are unchanged: the Geyser
// widget (Lightning), our BTCPay Server button, and the static QR code.
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, Mic, Search, Users } from 'lucide-react';

const tabs = [
  { id: 'geyser', label: 'Lightning' },
  { id: 'btcpay', label: 'BTCPay' },
  { id: 'info', label: 'QR code' },
];

// Real allocation from the published ledger (May 2024 to December 2025).
// Every number here must match the linked spreadsheet.
const LEDGER = [
  { label: 'Education and training', pct: 31, amount: 659 },
  { label: 'Transport and connectivity', pct: 22, amount: 460 },
  { label: 'Operations and admin', pct: 20, amount: 425 },
  { label: 'Community events', pct: 16, amount: 350 },
  { label: 'Merchant onboarding', pct: 6, amount: 130 },
  { label: 'Platform fees', pct: 5, amount: 101 },
];

const BTCPAY_CSS = `
.btcpay-form { display: inline-flex; align-items: center; justify-content: center; }
.btcpay-form--block { flex-direction: column; }
.btcpay-input-price { -moz-appearance: textfield; border: none; box-shadow: none; text-align: center; font-size: 25px; margin: auto; border-radius: 5px; line-height: 35px; background: #fff; }
`;

export default function DonateContent({ verifiedCount = 0 }) {
  const [activeTab, setActiveTab] = useState('geyser');
  const uses = [
    { title: 'Education', text: 'Free Bitcoin Diploma cohorts, run with My First Bitcoin.', Icon: BookOpen },
    { title: 'Community', text: 'Bitcoin Ikorodu, where merchants earn and spend sats.', Icon: Users },
    { title: 'Reporting', text: 'Stories on the builders and communities using Bitcoin.', Icon: Mic },
    { title: 'Research', text: `A directory of ${verifiedCount || 'over 100'} builders checked by our reporters.`, Icon: Search },
  ];

  return (
    <div className="nl pt-16">
      {/* ===== Hero with the ways to give ===== */}
      <section id="give" className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 scroll-mt-20">
        <div className="nl-hero !rounded-[24px] sm:!rounded-[28px] p-5 sm:p-10 lg:p-14 flex flex-wrap gap-x-14 gap-y-8">
          <div className="flex-[1_1_440px] min-w-0">
            <h1 className="text-[30px] sm:text-[42px] lg:text-[50px] leading-[1.06] tracking-[-0.03em]">
              All of this was built on <span className="text-[var(--nl-y)]">less than most people spend on coffee.</span>
            </h1>
            <p className="nl-sub !text-base sm:!text-[17px] mt-4 max-w-[48ch]">
              Eight free Bitcoin Diploma cohorts, a circular economy in Ikorodu, and two years of reporting, funded by people like you. Every sat is published.
            </p>
            <a href="#ledger" className="nl-btn2 mt-7">See the ledger</a>
          </div>

          <div className="flex-[1_1_400px] min-w-0 bg-white text-[#111] rounded-[20px] p-4 sm:p-6">
            <b className="block text-xl">Send sats</b>
            <span className="text-sm text-[#6b7280]">Lightning or on-chain. Pick how you want to pay.</span>
            <div role="tablist" aria-label="How to pay" className="grid grid-cols-3 gap-1 p-1 mt-4 rounded-full bg-[#f3f4f6]">
              {tabs.map((tab) => (
                <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`min-h-11 rounded-full text-sm font-semibold ${activeTab === tab.id ? 'bg-[#fad604] text-[#111]' : 'text-[#4b5563]'}`}>
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="mt-4">
              {activeTab === 'geyser' && (
                <iframe
                  src="https://geyser.fund/widget/project/bitcoinafricastory/contribution?view=compact&colorMode=light"
                  title="Donate over Lightning with Geyser"
                  className="w-full border-0 bg-transparent"
                  style={{ minHeight: 460 }}
                />
              )}
              {activeTab === 'btcpay' && (
                <div className="flex flex-col items-center text-center py-6">
                  <p className="text-[15px] text-[#4b5563] mb-6 max-w-sm">Pay with our self-hosted BTCPay Server. No third-party processor.</p>
                  <style>{BTCPAY_CSS}</style>
                  <form method="POST" action="https://btcpay.ideasarelikeflames.org/api/v1/invoices" className="btcpay-form btcpay-form--block">
                    <input type="hidden" name="storeId" value="3dCgxFoFx9P8RaoetmngFa32H3PVXZRNykJgSat83fsc" />
                    <input type="hidden" name="currency" value="USD" />
                    <input type="image" className="submit" name="submit" src="https://btcpay.ideasarelikeflames.org/img/paybutton/pay.svg" style={{ width: '209px' }} alt="Pay with BTCPay Server, a Self-Hosted Bitcoin Payment Processor" />
                  </form>
                </div>
              )}
              {activeTab === 'info' && (
                <div className="flex flex-col items-center">
                  <p className="text-[15px] text-[#4b5563] mb-4 text-center">Scan the QR code to donate directly.</p>
                  <Image
                    // Payment QR codes: served byte-for-byte, never re-encoded.
                    unoptimized
                    src="/assets/qrcode.jpg"
                    alt="QR code for donations"
                    width={1600}
                    height={1600}
                    sizes="(min-width: 1024px) 420px, 100vw"
                    className="w-full max-w-[420px] h-auto rounded-xl"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===== What it pays for ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-[72px]" aria-labelledby="uses-h">
        <h2 id="uses-h" className="nl-h2">What your sats pay for</h2>
        <p className="nl-sub mt-1.5">Four things, and nothing else. No advertising and no sponsor deciding what we cover.</p>
        <div className="grid gap-3 sm:gap-4 mt-5 sm:mt-6 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))]">
          {uses.map(({ title, text, Icon }) => (
            <div key={title} className="nl-card p-5 sm:p-6">
              <span className="nl-ico" aria-hidden="true"><Icon size={20} /></span>
              <b className="block text-lg mt-3.5">{title}</b>
              <p className="nl-text2 text-[15px] mt-1.5">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Ledger ===== */}
      <section id="ledger" className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-[72px] pb-16 sm:pb-20 scroll-mt-20" aria-labelledby="ledger-h">
        <div className="nl-card p-5 sm:p-8 flex flex-wrap gap-x-14 gap-y-6">
          <div className="flex-[1_1_300px]">
            <h2 id="ledger-h" className="nl-h2">Where every sat has gone</h2>
            <p className="nl-sub mt-1.5">May 2024 to December 2025, published line by line.</p>
            <b className="block text-[32px] mt-5">$2,125.43</b>
            <span className="nl-meta">Total received</span>
            <div className="flex flex-wrap gap-2.5 mt-5">
              <a href="https://docs.google.com/spreadsheets/d/1I_9NWBWiHGnb11ncG-q0Et5-k0lKT6v9IFTBZQ8tdjM/edit?usp=sharing" target="_blank" rel="noopener noreferrer" className="nl-btn2">Full line-by-line report</a>
              <a href="https://geyser.fund/project/bitcoinafricastory/posts/view/5426" target="_blank" rel="noopener noreferrer" className="nl-link !text-sm !font-semibold underline">Geyser transparency post</a>
            </div>
          </div>
          <ul className="flex-[999_1_520px] min-w-0">
            {LEDGER.map((row, i) => (
              <li key={row.label} className={`grid grid-cols-[minmax(0,1fr)_auto_64px] gap-x-4 gap-y-1.5 items-center py-3 text-[15px] ${i ? 'border-t border-[var(--nl-line)]' : ''}`}>
                <span>{row.label}</span>
                <span className="nl-mute text-sm text-right">${row.amount}</span>
                <b className="text-right">{row.pct}%</b>
                <span className="col-span-3 block h-2.5 rounded-full bg-[var(--nl-raise)] overflow-hidden" aria-hidden="true">
                  <i className="block h-full rounded-full bg-[var(--nl-y)]" style={{ width: `${row.pct}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="nl-meta mt-4">Not ready to give? <Link href="/subscribe" className="font-semibold underline text-[var(--nl-ink)]">Subscribe free</Link> and share a story with a friend.</p>
      </section>
    </div>
  );
}
