'use client';

// Contact form. Sending opens a Gmail compose window addressed to us, with
// the reader's message filled in.
import { useState } from 'react';

const TOPICS = ['A question', 'A correction', 'A story idea', 'Writing for us', 'Partnership'];

export default function ContactForm() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: TOPICS[0], message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const bodyContent = `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=Bitcoinafricastory@proton.me&su=${encodeURIComponent(
      formData.subject
    )}&body=${encodeURIComponent(bodyContent)}`;
    window.open(gmailUrl, '_blank');
    setSent(true);
    setFormData({ name: '', email: '', subject: TOPICS[0], message: '' });
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  return (
    <form onSubmit={handleSubmit} className="nl-card p-5 sm:p-8 flex flex-col gap-[18px]">
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="nl-label">Your name</label>
          <input id="name" name="name" value={formData.name} onChange={handleChange} autoComplete="name" required className="nl-input" />
        </div>
        <div>
          <label htmlFor="email" className="nl-label">Email</label>
          <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} autoComplete="email" required className="nl-input" />
        </div>
      </div>
      <div>
        <label htmlFor="subject" className="nl-label">What is it about?</label>
        <select id="subject" name="subject" value={formData.subject} onChange={handleChange} className="nl-input">
          {TOPICS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="message" className="nl-label">Message</label>
        <textarea id="message" name="message" value={formData.message} onChange={handleChange} rows={6} required className="nl-input" />
      </div>
      {sent && <p className="nl-okbox" role="status">A new tab opened with your message in Gmail. Press Send there to reach us.</p>}
      <button type="submit" className="nl-btn self-start w-full sm:w-auto">Send message</button>
    </form>
  );
}
