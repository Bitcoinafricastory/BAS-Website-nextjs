'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle, PlusCircle } from 'lucide-react';
import StoryEditor from '@/components/StoryEditor';
import { loadFirestore, loadStorage } from '@/lib/firebase-browser';

const categories = ['All', 'Adoption', 'Regulations', 'Education', 'Technology', 'Economy', 'Security', 'Community'];

const emptyForm = {
  title: '',
  slug: '',
  category: '',
  date: new Date().toISOString().split('T')[0],
  readTime: '',
  image: '',
  excerpt: '',
  content: '',
  authorName: '',
  authorImage: '',
  authorLinkedIn: '',
  authorX: '',
  youtubeUrl: '',
};

// "Share your story" on the News page: a short pitch and the submission form
// (saved to submitted_stories for the team to review).
export default function ShareStory({ standalone = false }) {
  const [showForm, setShowForm] = useState(standalone);
  const [imageMode, setImageMode] = useState('url');
  const [imagePreview, setImagePreview] = useState('');
  const [authorImageMode, setAuthorImageMode] = useState('url');
  const [authorImagePreview, setAuthorImagePreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [formData, setFormData] = useState(emptyForm);


  const categoriesToShow = categories.filter((c) => c !== 'All');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'title' && { slug: value.toLowerCase().replace(/\s+/g, '-') }),
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError('Image file must not be more than 5MB');
      return;
    }
    setImagePreview(URL.createObjectURL(file));
    setFormData((prev) => ({ ...prev, image: file }));
    setSubmitError('');
  };

  const handleAuthorFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError('Image file must not be more than 5MB');
      return;
    }
    setAuthorImagePreview(URL.createObjectURL(file));
    setFormData((prev) => ({ ...prev, authorImage: file }));
    setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    setSubmitMessage('');

    try {
      if (!formData.title || !formData.category || !formData.date || !formData.excerpt || !formData.content || !formData.authorName) {
        setSubmitError('Please fill in all required fields');
        setIsSubmitting(false);
        return;
      }

      const { db, collection, addDoc, serverTimestamp } = await loadFirestore();
      const { storage, ref, uploadBytes, getDownloadURL } = await loadStorage();
      let imageUrl = formData.image;
      if (imageUrl instanceof Blob) {
        const storageRef = ref(storage, `submissions/sub_${Date.now()}`);
        await uploadBytes(storageRef, imageUrl);
        imageUrl = await getDownloadURL(storageRef);
      }

      let authorImageUrl = formData.authorImage;
      if (authorImageUrl instanceof Blob) {
        const authorStorageRef = ref(storage, `submissions/author_${Date.now()}`);
        await uploadBytes(authorStorageRef, authorImageUrl);
        authorImageUrl = await getDownloadURL(authorStorageRef);
      }

      await addDoc(collection(db, 'submitted_stories'), {
        title: formData.title,
        slug: formData.slug,
        category: formData.category,
        date: formData.date,
        readTime: formData.readTime || '5 min read',
        image: imageUrl,
        excerpt: formData.excerpt,
        content: formData.content,
        authorName: formData.authorName,
        authorImage: authorImageUrl || '',
        authorLinkedIn: formData.authorLinkedIn || '',
        authorX: formData.authorX || '',
        youtubeUrl: formData.youtubeUrl || '',
        submittedAt: serverTimestamp(),
      });

      setSubmitMessage('Story submitted successfully! Thank you for your contribution.');
      setFormData(emptyForm);
      setImagePreview('');
      setAuthorImagePreview('');
      setImageMode('url');
      setAuthorImageMode('url');

      setTimeout(() => setSubmitMessage(''), 5000);
    } catch (error) {
      console.error('Error submitting story:', error);
      setSubmitError('Failed to submit story. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <section id="share" className="scroll-mt-20">
        <div>
          {!standalone && (
          <div className="nl-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5">
            <div className="max-w-xl">
              <h2 className="nl-h2">Share your story</h2>
              <p className="nl-sub mt-2">
                Have a Bitcoin adoption story or education content to share? Our reporters review every story before it goes live.
              </p>
            </div>
            <button type="button" onClick={() => setShowForm(!showForm)} className={showForm ? 'nl-btn2' : 'nl-btn'} aria-expanded={showForm}>
              {showForm ? 'Cancel' : 'Submit your story'}
            </button>
          </div>

          )}

          {showForm && (
            <div className={`nl-card p-5 sm:p-8 ${standalone ? '' : 'mt-4'}`}>
              <div className="flex items-center gap-3 mb-6">
                <div className="nl-ico">
                  <PlusCircle size={20} />
                </div>
                <div>
                  <h2 className="text-xl">Submit your story</h2>
                  <p className="text-xs nl-mute">Fill in the details below</p>
                </div>
              </div>

              {submitError && (
                <div className="nl-errbox mb-6 flex items-start gap-3">
                  <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
                  <p >{submitError}</p>
                </div>
              )}
              {submitMessage && (
                <div className="nl-okbox mb-6 flex items-start gap-3">
                  <CheckCircle size={20} className="mt-0.5 flex-shrink-0" />
                  <p >{submitMessage}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="nl-label">Title *</label>
                  <input type="text" name="title" value={formData.title} onChange={handleInputChange} required className="nl-input" placeholder="e.g., How Bitcoin Changed My Business" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="nl-label">Category *</label>
                    <select name="category" value={formData.category} onChange={handleInputChange} required className="nl-input">
                      <option value="">Select a category</option>
                      {categoriesToShow.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="nl-label">Date *</label>
                    <input type="date" name="date" value={formData.date} onChange={handleInputChange} required className="nl-input" />
                  </div>
                </div>

                <div>
                  <label className="nl-label">Excerpt *</label>
                  <textarea name="excerpt" value={formData.excerpt} onChange={handleInputChange} required rows="3" className="nl-input" placeholder="A short summary of your story" />
                </div>

                <div>
                  <label className="nl-label">Full Story *</label>
                  <div className="bg-white text-[#111] rounded-xl overflow-hidden border border-[var(--nl-line)]">
                    <StoryEditor value={formData.content} onChange={(content) => setFormData((prev) => ({ ...prev, content }))} />
                  </div>
                </div>

                <div>
                  <label className="nl-label">Cover Image</label>
                  <div className="flex gap-2 mb-4">
                    <button type="button" onClick={() => setImageMode('url')} className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${imageMode === 'url' ? 'bg-[var(--nl-y)] text-[#111]' : 'bg-[var(--nl-raise)] nl-mute'}`}>URL</button>
                    <button type="button" onClick={() => setImageMode('file')} className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${imageMode === 'file' ? 'bg-[var(--nl-y)] text-[#111]' : 'bg-[var(--nl-raise)] nl-mute'}`}>Upload</button>
                  </div>
                  {imageMode === 'url' ? (
                    <input type="url" value={formData.image instanceof Blob ? '' : formData.image} onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))} className="nl-input" placeholder="https://example.com/image.jpg" />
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="nl-label">Your Name *</label>
                    <input type="text" name="authorName" value={formData.authorName} onChange={handleInputChange} required className="nl-input" placeholder="Your full name" />
                  </div>
                  <div>
                    <label className="nl-label">Read Time</label>
                    <input type="text" name="readTime" value={formData.readTime} onChange={handleInputChange} className="nl-input" placeholder="e.g., 5 min read" />
                  </div>
                </div>

                <div>
                  <label className="nl-label">Your Photo</label>
                  <div className="flex gap-2 mb-4">
                    <button type="button" onClick={() => setAuthorImageMode('url')} className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${authorImageMode === 'url' ? 'bg-[var(--nl-y)] text-[#111]' : 'bg-[var(--nl-raise)] nl-mute'}`}>URL</button>
                    <button type="button" onClick={() => setAuthorImageMode('file')} className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${authorImageMode === 'file' ? 'bg-[var(--nl-y)] text-[#111]' : 'bg-[var(--nl-raise)] nl-mute'}`}>Upload</button>
                  </div>
                  {authorImageMode === 'url' ? (
                    <input type="url" value={formData.authorImage instanceof Blob ? '' : formData.authorImage} onChange={(e) => setFormData((prev) => ({ ...prev, authorImage: e.target.value }))} className="nl-input" placeholder="https://example.com/you.jpg" />
                  ) : (
                    <input type="file" onChange={handleAuthorFileChange} accept="image/*" className="nl-input file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[var(--nl-y)] file:text-[#111] file:cursor-pointer" />
                  )}
                  {authorImagePreview && (
                    <div className="mt-4 rounded-full overflow-hidden border border-[var(--nl-line)] h-20 w-20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={authorImagePreview} className="w-full h-full object-cover" alt="Preview" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="nl-label">LinkedIn (optional)</label>
                    <input type="url" name="authorLinkedIn" value={formData.authorLinkedIn} onChange={handleInputChange} className="nl-input" placeholder="https://linkedin.com/in/you" />
                  </div>
                  <div>
                    <label className="nl-label">X / Twitter (optional)</label>
                    <input type="url" name="authorX" value={formData.authorX} onChange={handleInputChange} className="nl-input" placeholder="https://x.com/you" />
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting} className="nl-btn w-full">
                  {isSubmitting ? 'Submitting...' : 'Submit Story'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
