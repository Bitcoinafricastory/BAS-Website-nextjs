'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X as CloseIcon, Save } from 'lucide-react';
import { loadFirestore, loadStorage } from '@/lib/firebase-browser';

// "2026-06-17" -> { day: 17, month: 'JUN', weekday: 'Wednesday' }. Falls back
// gracefully since this field is free text in the admin form, not guaranteed
// to be a strict date.
function parseEventDate(dateStr) {
  if (!dateStr) return { day: '–', month: '', weekday: '' };
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return { day: dateStr, month: '', weekday: '' };
  return {
    day: d.getDate(),
    month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    weekday: d.toLocaleDateString('en-US', { weekday: 'long' }),
  };
}

const dateMs = (d) => { const t = new Date(d).getTime(); return Number.isNaN(t) ? null : t; };
const fullDate = (d) => { const t = new Date(d); return Number.isNaN(t.getTime()) ? d : t.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
// Past once the day is over (an event dated today still counts as upcoming).
function isPast(e) {
  const t = dateMs(e.date);
  if (t === null) return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return t < startOfToday.getTime();
}

export default function EventsContent({ initialEvents = [] }) {
  const [events] = useState(initialEvents);
  const [timeFilter, setTimeFilter] = useState('upcoming'); // upcoming | past
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [submitFormData, setSubmitFormData] = useState({
    eventName: '',
    venue: '',
    address: '',
    date: '',
    time: '',
    description: '',
    banner: '',
    registrationUrl: '',
  });
  const [imageMode, setImageMode] = useState('url');
  const [imagePreview, setImagePreview] = useState('');

  // Soonest first. Events with no readable date go last.
  const sorted = useMemo(() => [...events].sort((a, b) => (dateMs(a.date) ?? Infinity) - (dateMs(b.date) ?? Infinity)), [events]);

  const compressImage = (file, maxWidth = 1200) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = (maxWidth / width) * height;
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.8);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      setSubmitting(true);
      const compressedBlob = await compressImage(file);
      setSubmitFormData((prev) => ({ ...prev, banner: compressedBlob }));
      setImagePreview(URL.createObjectURL(compressedBlob));
    } catch (err) {
      console.error('Image compression error', err);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitFormData({ eventName: '', venue: '', address: '', date: '', time: '', description: '', banner: '', registrationUrl: '' });
    setImagePreview('');
  };

  const handleSubmitEvent = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice('');
    try {
      const { db, collection, addDoc, serverTimestamp } = await loadFirestore();
      const { storage, ref, uploadBytes, getDownloadURL } = await loadStorage();
      let bannerUrl = submitFormData.banner;
      if (bannerUrl instanceof Blob) {
        const storageRef = ref(storage, `submittedEvents/banner_${Date.now()}`);
        await uploadBytes(storageRef, bannerUrl);
        bannerUrl = await getDownloadURL(storageRef);
      }

      await addDoc(collection(db, 'submittedEvents'), {
        eventName: submitFormData.eventName,
        venue: submitFormData.venue,
        address: submitFormData.address,
        date: submitFormData.date,
        time: submitFormData.time,
        description: submitFormData.description,
        banner: bannerUrl || '',
        registrationUrl: submitFormData.registrationUrl || '',
        submittedAt: serverTimestamp(),
        status: 'pending',
      });

      resetForm();
      setShowSubmitModal(false);
      setNotice('Event submitted successfully! Our team will review it shortly.');
    } catch (err) {
      console.error('Error submitting event:', err);
      setNotice('Failed to submit event. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const upcoming = sorted.filter((e) => !isPast(e));
  const past = sorted.filter((e) => isPast(e)).reverse();
  const featured = upcoming[0];

  const Row = ({ e, muted }) => {
    const { day, month } = parseEventDate(e.date);
    const place = [e.city || e.venue, e.format === 'virtual' ? 'Online' : 'In person'].filter(Boolean);
    return (
      <Link href={`/events/${e.id}`} className="nl-card nl-hover flex items-center gap-4 sm:gap-5 px-4 py-3.5 sm:px-5 sm:py-[18px]">
        <span className={`w-14 h-14 sm:w-[68px] sm:h-[72px] rounded-[14px] flex flex-col items-center justify-center flex-none ${muted ? 'bg-[var(--nl-raise)]' : 'bg-[var(--nl-soft)]'}`}>
          <b className="text-xl sm:text-2xl leading-none">{day}</b>
          <span className="text-[11px] sm:text-xs font-semibold">{month}</span>
        </span>
        <span className="flex-1 min-w-0">
          <b className="nl-title block text-base sm:text-[19px] leading-snug">{e.eventName}</b>
          <span className="nl-meta sm:!text-sm mt-0.5">{e.time && <span>{e.time}</span>}{place.map((p) => <span key={p}>{p}</span>)}</span>
        </span>
        {!muted && <span className="nl-btn2 !min-h-[42px] hidden sm:inline-flex">Details</span>}
      </Link>
    );
  };

  return (
    <div className="nl pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 sm:pb-20">
        <h1 className="nl-h1">Bitcoin events across Africa</h1>
        <p className="nl-sub sm:!text-[17px] mt-1.5">Meetups, conferences and classes we are covering or running.</p>

        {featured && (
          <Link href={`/events/${featured.id}`} className="nl-card nl-hover flex flex-wrap overflow-hidden mt-6 sm:mt-8">
            <span className="relative block flex-[1_1_520px] min-w-0 h-[200px] sm:h-[340px] nl-img">
              {featured.banner && <Image src={featured.banner} alt={featured.eventName} fill priority sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />}
            </span>
            <span className="flex-[1_1_420px] min-w-0 p-5 sm:p-8 flex flex-col justify-center gap-3">
              <span className="nl-tag !bg-[#111] !text-[#fad604] self-start">Next up</span>
              <b className="nl-title text-2xl sm:text-[30px] leading-[1.15] tracking-[-0.02em]">{featured.eventName}</b>
              <span className="nl-meta sm:!text-[15px]">
                {featured.date && <span>{fullDate(featured.date)}</span>}
                {(featured.venue || featured.city) && <span>{[featured.venue, featured.city].filter(Boolean).join(', ')}</span>}
                <span>{featured.format === 'virtual' ? 'Online' : 'In person'}</span>
              </span>
              {featured.description && <span className="nl-text2 text-[15px] line-clamp-3">{featured.description}</span>}
              <span className="nl-btn self-start mt-1.5">Event details</span>
            </span>
          </Link>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 mt-10 sm:mt-12 mb-4">
          <div role="tablist" aria-label="When" className="inline-flex p-1 rounded-full bg-[var(--nl-card)] border border-[var(--nl-line)]">
            {[['upcoming', `Upcoming (${upcoming.length})`], ['past', `Past (${past.length})`]].map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={timeFilter === k} onClick={() => setTimeFilter(k)}
                className={`min-h-11 px-5 rounded-full text-[15px] font-semibold ${timeFilter === k ? 'bg-[var(--nl-ink)] text-[var(--nl-page)]' : 'nl-text2'}`}>
                {label}
              </button>
            ))}
          </div>
          <a href="#submit" className="nl-btn2 !min-h-11 hidden sm:inline-flex">Submit your event</a>
        </div>

        {/* Both lists are in the HTML; the tabs only switch which one shows. */}
        <div className={timeFilter === 'upcoming' ? 'flex flex-col gap-3' : 'hidden'}>
          {upcoming.length ? upcoming.map((e) => <Row key={e.id} e={e} />) : <p className="nl-card p-8 nl-mute text-center">No upcoming events yet. Check back soon, or send us yours.</p>}
        </div>
        <div className={timeFilter === 'past' ? 'grid gap-3 grid-cols-1 md:grid-cols-2' : 'hidden'}>
          {past.map((e) => <Row key={e.id} e={e} muted />)}
        </div>

        {timeFilter === 'upcoming' && past.length > 0 && (
          <>
            <h2 className="nl-h2 mt-12 sm:mt-14 mb-4">Recently</h2>
            <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
              {past.slice(0, 6).map((e) => <Row key={e.id} e={e} muted />)}
            </div>
          </>
        )}

        <section id="submit" className="nl-hero !rounded-[24px] mt-14 sm:mt-16 p-6 sm:p-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 scroll-mt-24">
          <div className="max-w-[620px]">
            <h2 className="text-2xl sm:text-[28px] leading-tight">Hosting a Bitcoin event in Africa?</h2>
            <p className="nl-sub mt-2">Send us the details. We list events from communities across the continent, and organisers handle their own registration.</p>
            {notice && <p className="mt-3 text-sm text-[var(--nl-y)]" role="status">{notice}</p>}
          </div>
          <button type="button" onClick={() => setShowSubmitModal(true)} className="nl-btn w-full sm:w-auto">Submit your event</button>
        </section>
      </div>

      {showSubmitModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="nl-card relative w-full max-w-3xl max-h-[90vh] overflow-y-auto !rounded-3xl">
            <div className="sticky top-0 bg-[var(--nl-card)] border-b border-[var(--nl-line)] p-5 sm:p-6 flex items-center justify-between z-10">
              <div>
                <h2 className="text-2xl">Submit your event</h2>
                <p className="text-sm nl-mute mt-1">Share your Bitcoin event with the community</p>
              </div>
              <button onClick={() => { setShowSubmitModal(false); resetForm(); }} className="nl-round !border-0" aria-label="Close">
                <CloseIcon size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmitEvent} className="p-5 sm:p-6 space-y-5">
              <div>
                <label className="nl-label">Event Name *</label>
                <input type="text" value={submitFormData.eventName} onChange={(e) => setSubmitFormData((prev) => ({ ...prev, eventName: e.target.value }))} required className="nl-input" placeholder="e.g., Lagos Bitcoin Meetup" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="nl-label">Venue Name *</label>
                  <input type="text" value={submitFormData.venue} onChange={(e) => setSubmitFormData((prev) => ({ ...prev, venue: e.target.value }))} required className="nl-input" placeholder="e.g., Innovation Hub" />
                </div>
                <div>
                  <label className="nl-label">Physical Address *</label>
                  <input type="text" value={submitFormData.address} onChange={(e) => setSubmitFormData((prev) => ({ ...prev, address: e.target.value }))} required className="nl-input" placeholder="e.g., 123 Freedom Way" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="nl-label">Date *</label>
                  <input type="date" value={submitFormData.date} onChange={(e) => setSubmitFormData((prev) => ({ ...prev, date: e.target.value }))} required className="nl-input" />
                </div>
                <div>
                  <label className="nl-label">Time *</label>
                  <input type="text" value={submitFormData.time} onChange={(e) => setSubmitFormData((prev) => ({ ...prev, time: e.target.value }))} required placeholder="e.g., 6:00 PM" className="nl-input" />
                </div>
              </div>

              <div>
                <label className="nl-label">Event Description *</label>
                <textarea value={submitFormData.description} onChange={(e) => setSubmitFormData((prev) => ({ ...prev, description: e.target.value }))} required rows="4" className="nl-input" placeholder="Tell everyone what this event is about..." />
              </div>

              <div>
                <label className="nl-label">Event Banner Image *</label>
                <div className="flex gap-2 mb-4">
                  <button type="button" onClick={() => setImageMode('url')} className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${imageMode === 'url' ? 'bg-[var(--nl-y)] text-[#111]' : 'bg-[var(--nl-raise)] nl-mute'}`}>URL</button>
                  <button type="button" onClick={() => setImageMode('file')} className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${imageMode === 'file' ? 'bg-[var(--nl-y)] text-[#111]' : 'bg-[var(--nl-raise)] nl-mute'}`}>Upload</button>
                </div>

                {imageMode === 'url' ? (
                  <input type="url" value={submitFormData.banner instanceof Blob ? '' : submitFormData.banner} onChange={(e) => setSubmitFormData((prev) => ({ ...prev, banner: e.target.value }))} required className="nl-input" placeholder="https://example.com/banner.jpg" />
                ) : (
                  <input type="file" onChange={handleFileChange} accept="image/*" className="nl-input file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[var(--nl-y)] file:text-[#111] file:cursor-pointer" />
                )}

                {imagePreview && (
                  <div className="mt-4 rounded-xl overflow-hidden border border-[var(--nl-line)] h-32">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
                  </div>
                )}
              </div>

              <div>
                <label className="nl-label">Registration Link (Optional)</label>
                <input type="url" value={submitFormData.registrationUrl} onChange={(e) => setSubmitFormData((prev) => ({ ...prev, registrationUrl: e.target.value }))} className="nl-input" placeholder="https://register.example.com/your-event" />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={submitting} className="nl-btn flex-1">
                  <Save size={18} />
                  {submitting ? 'Submitting…' : 'Submit event'}
                </button>
                <button type="button" onClick={() => setShowSubmitModal(false)} className="nl-btn2">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
