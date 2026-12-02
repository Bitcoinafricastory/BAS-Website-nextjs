'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Save, Eye, X, LoaderCircle, FileText, CheckCircle2, Archive, Clock, Send } from 'lucide-react';
import { db, storage, auth } from '@/lib/firebase';
import { compressImage } from '@/lib/compress-image';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { preventHyphenBreaks } from '@/lib/article-content';
import StoryEditor from '@/components/StoryEditor';
import ImageUploader from '@/components/dashboard/ImageUploader';
import SeoPanel from '@/components/dashboard/SeoPanel';
import AiTools from '@/components/dashboard/AiTools';
import EntityLinker from '@/components/dashboard/EntityLinker';
import EntityExtractionReview from '@/components/dashboard/EntityExtractionReview';
import { getActiveAuthors } from '@/lib/authors';
import { logActivity } from '@/lib/activity-log';
import { useAccess } from '@/context/AccessContext';

// Writers can only keep articles as drafts or send them for review.
const WRITER_STATUSES = ['draft', 'review'];

const CATEGORIES = ['Adoption', 'Regulations', 'Education', 'Technology', 'Economy', 'Security', 'Community'];

const STATUSES = [
  { value: 'draft', label: 'Draft', icon: FileText, color: 'text-gray-400 bg-gray-500/10 border-gray-500/30' },
  { value: 'review', label: 'In Review', icon: Clock, color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
  { value: 'scheduled', label: 'Scheduled', icon: Clock, color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
  { value: 'published', label: 'Published', icon: CheckCircle2, color: 'text-green-400 bg-green-500/10 border-green-500/30' },
  { value: 'archived', label: 'Archived', icon: Archive, color: 'text-orange-400 bg-orange-500/10 border-orange-500/30' },
];

const emptyForm = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: 'Adoption',
  image: '',
  author: 'Bitcoin Educator',
  authorId: '',
  authorImage: '',
  authorLinkedIn: '',
  authorX: '',
  date: new Date().toISOString().split('T')[0],
  readTime: '5 min read',
  youtubeUrl: '',
  isPopular: false,
  isTopStory: false,
  status: 'draft',
  // SEO / AEO fields
  seoTitle: '',
  metaDescription: '',
  focusKeywords: '',
  canonicalUrl: '',
  imageAlt: '',
  tags: [],
  keyTakeaways: [],
  faqs: [],
  showFaqs: false,
  linkedEntityIds: [],
};

const AUTOSAVE_KEY = 'bas_article_draft';

function loadInitialForm(editingPost) {
  if (editingPost) return editingPost;
  // Restore an in-progress draft from a previous session, if any.
  try {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(AUTOSAVE_KEY) : null;
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.title) return { ...emptyForm, date: todayLocal(), ...parsed };
    }
  } catch {}
  return { ...emptyForm, date: todayLocal() };
}

// Today's date in the writer's own time zone, worked out when the form opens.
// emptyForm.date is fixed when the dashboard first loads and is a UTC day, so
// a tab left open overnight, or a story started before midnight UTC, gave new
// articles yesterday's date (9 live articles show a day earlier than they
// went live).
function todayLocal() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function ArticleEditor({ editingPost, onDone, onNotify }) {
  const { canPublish } = useAccess();
  const [form, setForm] = useState(() => loadInitialForm(editingPost));
  const [imagePreview, setImagePreview] = useState(() => {
    if (editingPost?.image) return editingPost.image;
    const f = loadInitialForm(editingPost);
    return typeof f.image === 'string' ? f.image : '';
  });
  const [authors, setAuthors] = useState([]);
  // Only count the slug as "manually set" when the article actually HAS one.
  // Keying this off editingPost alone meant any existing article with an empty
  // slug was permanently locked out of auto-generation, so editing its title
  // never produced a slug and the article stayed unreachable.
  const [slugTouched, setSlugTouched] = useState(!!editingPost?.slug);
  const [busy, setBusy] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [extractionState, setExtractionState] = useState(null); // null | 'loading' | { suggestions, degraded, reason }
  const [pendingArticleId, setPendingArticleId] = useState(null); // set only when extraction runs post-publish, so confirming persists immediately
  const isEditing = !!editingPost;

  // Load active authors once for the picker.
  useEffect(() => {
    getActiveAuthors().then(setAuthors).catch((err) => {
      console.warn('Could not load authors for picker', err);
    });
  }, []);

  // Draft auto-save to localStorage (only for NEW articles, not edits).
  useEffect(() => {
    if (isEditing) return;
    const t = setTimeout(() => {
      try {
        const serializable = { ...form, image: typeof form.image === 'string' ? form.image : '', authorImage: typeof form.authorImage === 'string' ? form.authorImage : '' };
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(serializable));
        setLastSaved(new Date());
      } catch {}
    }, 1200);
    return () => clearTimeout(t);
  }, [form, isEditing]);

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  // A slug becomes a URL path, so it must contain only characters that survive
  // one unchanged. Anything else (spaces, colons, apostrophes, accents) gets
  // percent-encoded by the browser, which no longer matches the string stored
  // in Firestore — and the article 404s even though it published fine.
  const toSlug = (raw) =>
    (raw || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // strip accents: "café" → "cafe"
      .replace(/['’]/g, '')            // drop apostrophes rather than leaving a gap
      .replace(/[^a-z0-9\s-]/g, '')    // remove everything else non-URL-safe
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');            // collapse runs of hyphens

  const handleTitle = (title) => {
    update({ title, ...(slugTouched ? {} : { slug: toSlug(title) }) });
  };

  const uploadIfFile = useCallback(async (fileOrUrl, path) => {
    if (fileOrUrl instanceof Blob) {
      // Downscale before upload. Originals were going in at 1.7-3MB, which is
      // too large for WhatsApp to fetch as a link preview (it silently shows
      // no image) and makes the hero the slowest element on the page.
      const optimized = await compressImage(fileOrUrl);
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, optimized);
      return await getDownloadURL(storageRef);
    }
    return fileOrUrl;
  }, []);

  // Older articles (or images pasted/dragged straight into the body instead of
  // using the toolbar button) can end up with base64 images embedded directly
  // in the HTML — each one bloats the saved document and can push it past
  // Firestore's 1MB-per-document limit, causing saves to fail with no visible
  // cause. This scans the content for any embedded base64 image, uploads it to
  // Storage, and swaps in the small resulting URL — so the writer doesn't have
  // to hunt through a long article by hand to find the culprit.
  const [fixingImages, setFixingImages] = useState(false);
  const embeddedImageCount = (form.content?.match(/<img[^>]*\ssrc="data:image\/[^;]+;base64,/g) || []).length;

  const fixEmbeddedImages = async () => {
    const matches = [...(form.content || '').matchAll(/<img([^>]*)\ssrc="(data:image\/[^;"]+;base64,[^"]+)"([^>]*)>/g)];
    if (matches.length === 0) return;
    setFixingImages(true);
    let updated = form.content;
    let fixed = 0;
    try {
      for (const match of matches) {
        const [fullTag, , dataUri] = match;
        try {
          const blob = await (await fetch(dataUri)).blob();
          const url = await uploadIfFile(blob, `news/inline_${Date.now()}_${Math.random().toString(36).slice(2)}`);
          const newTag = fullTag.replace(dataUri, url);
          updated = updated.replace(fullTag, newTag);
          fixed += 1;
        } catch (err) {
          console.error('Failed to convert one embedded image:', err);
        }
      }
      update({ content: updated });
      onNotify?.('success', `Fixed ${fixed} of ${matches.length} embedded image${matches.length === 1 ? '' : 's'}. Save the article again now.`);
    } finally {
      setFixingImages(false);
    }
  };

  const handleSubmit = async (statusOverride) => {
    if (!form.title || !form.category || !form.excerpt) {
      onNotify?.('error', 'Please fill in title, category, and excerpt.');
      return;
    }
    setBusy(true);
    try {
      // eslint-disable-next-line react-hooks/purity -- runs inside an event handler, not render; false positive
      const imageUrl = await uploadIfFile(form.image, `news/featured_${Date.now()}`);
      // eslint-disable-next-line react-hooks/purity -- runs inside an event handler, not render; false positive
      const authorImageUrl = await uploadIfFile(form.authorImage, `authors/author_${Date.now()}`);

      const { id, _doc, ...rest } = form;
      const requested = statusOverride || form.status;
      // Belt and braces: the security rules refuse anything else from a writer.
      const finalStatus = canPublish || WRITER_STATUSES.includes(requested) ? requested : 'review';
      // Last line of defence: whatever route the value took to get here, the
      // stored slug must be URL-safe or the published article will 404.
      const safeSlug = toSlug(form.slug) || toSlug(form.title);
      // The moment an article first goes live, so search engines get its real
      // publish time (createdAt is when the first draft was saved, which can
      // be days earlier). Articles with no status are older live ones.
      const wasLive = !!editingPost && (!editingPost.status || editingPost.status === 'published');
      const firstPublish = finalStatus === 'published' && !wasLive && !editingPost?.publishedAt;
      const payload = {
        ...rest,
        slug: safeSlug,
        image: imageUrl,
        authorImage: authorImageUrl,
        status: finalStatus,
        updatedAt: serverTimestamp(),
        ...(firstPublish ? { publishedAt: serverTimestamp() } : {}),
      };

      let articleId = editingPost?.id;
      if (isEditing) {
        await updateDoc(doc(db, 'news', editingPost.id), payload);
        onNotify?.('success', finalStatus === 'review' && !canPublish ? 'Sent for review.' : 'Article updated successfully.');
      } else {
        if (!payload.image) {
          onNotify?.('error', 'Please provide a featured image.');
          setBusy(false);
          return;
        }
        const newDoc = await addDoc(collection(db, 'news'), { ...payload, createdAt: serverTimestamp() });
        articleId = newDoc.id;
        onNotify?.('success', finalStatus === 'published' ? 'Article published and live!' : finalStatus === 'review' ? 'Sent for review.' : 'Article saved.');
        try { localStorage.removeItem(AUTOSAVE_KEY); } catch {}
      }

      logActivity({
        action: finalStatus === 'published' ? 'published' : finalStatus === 'review' ? 'sent for review' : isEditing ? 'updated' : 'created',
        collection: 'news',
        id: articleId,
        title: form.title,
      });

      // Purge the ISR cache so the change is visible immediately. Public pages
      // set revalidate = 300, so without this the homepage, /news and the
      // footer keep serving a cached copy for up to five minutes after
      // publishing — which reads as "my article didn't save".
      try {
        const idToken = await auth.currentUser?.getIdToken();
        await fetch('/api/admin/revalidate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            idToken,
            slug: safeSlug,
            category: form.category,
            published: finalStatus === 'published',
            // Unpublishing a live article removes a public page; announce that too.
            wasPublished: wasLive,
          }),
        });
      } catch (err) {
        // Non-fatal: the article is already saved, it will just take the usual
        // five minutes to appear.
        console.warn('Could not purge cache after save:', err);
      }

      // Only run entity extraction on an actual publish, not draft saves —
      // no point suggesting directory matches for something not live yet.
      if (finalStatus === 'published') {
        runExtraction(articleId);
      } else {
        onDone?.();
      }
    } catch (err) {
      console.error('Save error:', err);
      if (/longer than \d+ bytes/i.test(err?.message || '')) {
        onNotify?.(
          'error',
          'This article is too large to save — usually caused by an image pasted or dragged directly into the body instead of using the image button. Delete any images inside the text and re-add them with the image toolbar button, then save again.'
        );
      } else {
        onNotify?.('error', 'Something went wrong. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  // persistDocId: when set, confirming the review immediately patches that
  // Firestore doc (post-publish flow, since the editor is about to close).
  // When called manually mid-edit (no persistDocId), results just update
  // local form state — they'll be saved next time the editor does save.
  const runExtraction = async (persistDocId = null) => {
    setExtractionState('loading');
    setPendingArticleId(persistDocId);
    try {
      const idToken = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/admin/entities/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title, excerpt: form.excerpt, content: form.content, category: form.category, idToken,
        }),
      });
      const data = await res.json();

      // Distinguish the failure modes. Previously every one of these — auth
      // rejection, server error, missing API key, genuinely zero matches —
      // cleared the loading state with no message, so "broken" and "nothing
      // found" were indistinguishable from the editor.
      if (!res.ok) {
        const detail =
          res.status === 401 ? 'Your session expired. Reload the page and sign in again.'
          : res.status === 403 ? 'This account is not on the admin allowlist (check ADMIN_EMAILS).'
          : data?.error || `Server returned ${res.status}.`;
        console.error('Entity extraction failed:', res.status, data);
        setExtractionState(null);
        onNotify?.('error', `Could not find matches: ${detail}`);
        if (persistDocId) onDone?.();
        return;
      }

      if (!data.suggestions || data.suggestions.length === 0) {
        setExtractionState(null);
        onNotify?.(
          'success',
          data.degraded
            ? `No directory matches found. Note: ${data.reason}`
            : 'No directory profiles matched this article.'
        );
        if (persistDocId) onDone?.();
        return;
      }
      setExtractionState({ suggestions: data.suggestions, degraded: data.degraded, reason: data.reason });
    } catch (err) {
      console.error('Entity extraction request failed:', err);
      setExtractionState(null);
      onNotify?.('error', `Could not reach the matching service: ${err?.message || 'unknown error'}`);
      if (persistDocId) onDone?.();
    }
  };

  const handleExtractionConfirm = async (slugs) => {
    const merged = Array.from(new Set([...(form.linkedEntityIds || []), ...slugs]));
    update({ linkedEntityIds: merged });
    if (pendingArticleId) {
      try {
        await updateDoc(doc(db, 'news', pendingArticleId), { linkedEntityIds: merged });
      } catch (err) {
        console.warn('Could not save linked entities:', err);
      }
      setExtractionState(null);
      setPendingArticleId(null);
      onDone?.();
    } else {
      setExtractionState(null);
    }
  };

  const handleExtractionSkip = () => {
    setExtractionState(null);
    if (pendingArticleId) {
      setPendingArticleId(null);
      onDone?.();
    }
  };

  const currentStatus = STATUSES.find((s) => s.value === form.status) || STATUSES[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main editor column */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl p-6">
          <input
            value={form.title}
            onChange={(e) => handleTitle(e.target.value)}
            placeholder="Article title…"
            className="w-full bg-transparent text-2xl md:text-3xl font-bold text-white placeholder-gray-700 focus:outline-none mb-4"
          />
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="text-gray-600">/news/</span>
            <input
              value={form.slug}
              onChange={(e) => { setSlugTouched(true); update({ slug: toSlug(e.target.value) }); }}
              onBlur={() => {
                // Empty slug → derive from title. Without this the field can be
                // left blank and the article ends up with no usable URL.
                if (!form.slug && form.title) {
                  setSlugTouched(false);
                  update({ slug: toSlug(form.title) });
                }
              }}
              placeholder="url-slug"
              className="flex-1 bg-transparent text-gray-400 focus:outline-none border-b border-transparent focus:border-gray-700"
            />
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl p-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">Excerpt</label>
          <textarea
            value={form.excerpt}
            onChange={(e) => update({ excerpt: e.target.value })}
            rows={2}
            placeholder="A short summary shown in cards and search results…"
            className="w-full px-4 py-3 bg-black/40 border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500 resize-none"
          />
        </div>

        <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl p-6">
          <label className="block text-sm font-medium text-gray-300 mb-3">Article Body</label>
          {embeddedImageCount > 0 && (
            <div className="mb-3 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center justify-between gap-4 flex-wrap">
              <p className="text-sm text-red-300">
                Found {embeddedImageCount} embedded image{embeddedImageCount === 1 ? '' : 's'} that will likely be too large to save.
              </p>
              <button
                type="button"
                onClick={fixEmbeddedImages}
                disabled={fixingImages}
                className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-lg text-sm font-semibold text-red-200 transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                {fixingImages ? <LoaderCircle className="animate-spin" size={14} /> : null}
                {fixingImages ? 'Fixing…' : 'Fix automatically'}
              </button>
            </div>
          )}
          <StoryEditor
            value={form.content}
            onChange={(content) => update({ content })}
            dark
            onImageUpload={(file) => uploadIfFile(file, `news/inline_${Date.now()}_${Math.random().toString(36).slice(2)}`)}
          />
        </div>

        <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl p-6">
          <ImageUploader
            label="Featured Image"
            value={form.image}
            preview={imagePreview}
            onChange={(val, prev) => { update({ image: val }); setImagePreview(prev); }}
          />
          <label className="block mt-4">
            <span className="block text-sm font-medium text-gray-300 mb-1.5">Image description (alt text)</span>
            <input
              type="text"
              value={form.imageAlt || ''}
              onChange={(e) => update({ imageAlt: e.target.value })}
              maxLength={160}
              placeholder="e.g. Three Bitcoin educators holding a certificate in Lusaka"
              className="w-full bg-black border border-gray-800 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:border-yellow-500 focus:outline-none"
            />
            <span className="block text-xs text-gray-500 mt-1.5">
              Describe what is in the photo, not the headline. Google Images and screen readers use this.
            </span>
          </label>
        </div>
      </div>

      {/* Sidebar: publish controls + metadata */}
      <div className="lg:col-span-1 space-y-6">
        {/* Publish box */}
        <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">Publish</h3>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${currentStatus.color}`}>
              <currentStatus.icon size={12} />
              {currentStatus.label}
            </span>
          </div>

          <label className="block text-xs font-medium text-gray-400 mb-2">Status</label>
          <select
            value={form.status}
            onChange={(e) => update({ status: e.target.value })}
            className="w-full px-3 py-2.5 bg-black/40 border border-gray-800 rounded-lg text-white focus:outline-none focus:border-yellow-500 mb-4 text-sm"
          >
            {STATUSES.filter((s) => canPublish || WRITER_STATUSES.includes(s.value)).map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          {lastSaved && !isEditing && (
            <p className="text-xs text-gray-500 mb-4 flex items-center gap-1.5">
              <Save size={12} /> Draft auto-saved {lastSaved.toLocaleTimeString()}
            </p>
          )}

          <div className="space-y-2">
            <button onClick={() => setShowPreview(true)} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-gray-800 rounded-lg text-sm font-medium transition-colors">
              <Eye size={16} /> Preview
            </button>
            <button onClick={() => handleSubmit('draft')} disabled={busy} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-gray-800 rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
              {busy ? <LoaderCircle className="animate-spin" size={16} /> : <FileText size={16} />} Save Draft
            </button>
            {canPublish ? (
              <button onClick={() => handleSubmit('published')} disabled={busy} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-yellow-500 text-black hover:bg-yellow-400 rounded-lg font-medium transition-colors disabled:opacity-50">
                {busy ? <LoaderCircle className="animate-spin" size={16} /> : <Send size={16} />} {isEditing ? 'Update & Publish' : 'Publish'}
              </button>
            ) : (
              <>
                <button onClick={() => handleSubmit('review')} disabled={busy} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-yellow-500 text-black hover:bg-yellow-400 rounded-lg font-medium transition-colors disabled:opacity-50">
                  {busy ? <LoaderCircle className="animate-spin" size={16} /> : <Send size={16} />} Send for review
                </button>
                <p className="text-xs text-gray-500">An editor or the owner publishes it after checking.</p>
              </>
            )}
          </div>
        </div>

        {/* SEO / AEO panel */}
        <SeoPanel form={form} update={update} />

        {/* AI editorial tools */}
        <AiTools form={form} update={update} />

        {/* Metadata */}
        <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold">Article Details</h3>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2">Category</label>
            <select value={form.category} onChange={(e) => update({ category: e.target.value })} className="w-full px-3 py-2.5 bg-black/40 border border-gray-800 rounded-lg text-white focus:outline-none focus:border-yellow-500 text-base">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2">Date</label>
              <input type="date" value={form.date} onChange={(e) => update({ date: e.target.value })} className="w-full px-3 py-2.5 bg-black/40 border border-gray-800 rounded-lg text-white focus:outline-none focus:border-yellow-500 text-base" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2">Read Time</label>
              <input value={form.readTime} onChange={(e) => update({ readTime: e.target.value })} placeholder="5 min read" className="w-full px-3 py-2.5 bg-black/40 border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500 text-base" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2">YouTube URL (optional)</label>
            <input value={form.youtubeUrl} onChange={(e) => update({ youtubeUrl: e.target.value })} placeholder="https://youtube.com/watch?v=…" className="w-full px-3 py-2.5 bg-black/40 border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500 text-base" />
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input type="checkbox" checked={!!form.isPopular} onChange={(e) => update({ isPopular: e.target.checked })} className="accent-yellow-500 w-4 h-4" />
              Mark as Popular
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input type="checkbox" checked={!!form.isTopStory} onChange={(e) => update({ isTopStory: e.target.checked })} className="accent-yellow-500 w-4 h-4" />
              Mark as Top Story
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input type="checkbox" checked={!!form.showFaqs} onChange={(e) => update({ showFaqs: e.target.checked })} className="accent-yellow-500 w-4 h-4" />
              Show FAQ section on published article
            </label>

            {form.showFaqs && (
              <div className="mt-2 space-y-3">
                {(form.faqs || []).map((faq, i) => (
                  <div key={i} className="p-3 bg-black/40 border border-gray-800 rounded-lg space-y-2">
                    <div className="flex items-start gap-2">
                      <input
                        value={faq.question || ''}
                        onChange={(e) => {
                          const next = [...(form.faqs || [])];
                          next[i] = { ...next[i], question: e.target.value };
                          update({ faqs: next });
                        }}
                        placeholder="Question"
                        className="flex-1 px-2.5 py-1.5 bg-black border border-gray-800 rounded-md text-sm font-medium text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500"
                      />
                      <button
                        type="button"
                        onClick={() => update({ faqs: (form.faqs || []).filter((_, idx) => idx !== i) })}
                        className="p-1.5 text-gray-500 hover:text-red-400 transition-colors"
                        aria-label="Remove FAQ"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <textarea
                      value={faq.answer || ''}
                      onChange={(e) => {
                        const next = [...(form.faqs || [])];
                        next[i] = { ...next[i], answer: e.target.value };
                        update({ faqs: next });
                      }}
                      rows={2}
                      placeholder="Answer"
                      className="w-full px-2.5 py-1.5 bg-black border border-gray-800 rounded-md text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-yellow-500 resize-none"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => update({ faqs: [...(form.faqs || []), { question: '', answer: '' }] })}
                  className="w-full px-3 py-2 bg-white/5 hover:bg-white/10 border border-dashed border-gray-700 rounded-lg text-sm text-gray-400 transition-colors"
                >
                  + Add FAQ
                </button>
                {form.faqs?.length === 0 && (
                  <p className="text-xs text-yellow-500/80">No FAQs yet — add one above or use AI Tools to draft a starting point.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Author */}
        <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold">Author</h3>
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-2">Choose author</label>
            <select
              value={form.authorId || ''}
              onChange={(e) => {
                const chosen = authors.find((a) => a.id === e.target.value);
                if (!chosen) {
                  update({ authorId: '', author: '', authorImage: '', authorLinkedIn: '', authorX: '' });
                  return;
                }
                // Denormalize the author's current details onto the article so
                // legacy display code (which reads post.author, post.authorImage,
                // etc.) keeps working unchanged. The canonical link is authorId.
                update({
                  authorId: chosen.id,
                  author: chosen.name || '',
                  authorImage: chosen.avatar || '',
                  authorLinkedIn: chosen.linkedin || '',
                  authorX: chosen.twitter || '',
                });
              }}
              className="w-full px-3 py-2.5 bg-black/40 border border-gray-800 rounded-lg text-white focus:outline-none focus:border-yellow-500 text-sm"
            >
              <option value="">— Select an author —</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}{a.role ? ` · ${a.role}` : ''}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-2">
              Authors are managed in the{' '}
              <Link href="/dashboard/authors" className="text-yellow-500 hover:underline">Authors section</Link>.
              The chosen author&rsquo;s name, photo, and socials appear on the article automatically.
            </p>
          </div>
          {form.author && (
            <div className="flex items-center gap-3 p-3 bg-black/40 border border-gray-800 rounded-lg">
              {form.authorImage && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={form.authorImage} alt="" className="w-10 h-10 rounded-full object-cover" />
              )}
              <div className="min-w-0">
                <p className="text-sm text-white truncate">{form.author}</p>
                {form.authorId ? (
                  <p className="text-xs text-gray-500">Linked to author record</p>
                ) : (
                  <p className="text-xs text-orange-400">Legacy byline — not linked to an author profile</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Linked directory profiles — powers the Related Coverage section on those profiles automatically */}
        <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">Linked Directory Profiles</h3>
            <button
              onClick={() => runExtraction(null)}
              disabled={!form.title || extractionState === 'loading'}
              className="text-xs font-semibold text-yellow-500 hover:text-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              {extractionState === 'loading' ? 'Scanning…' : 'Find matches'}
            </button>
          </div>
          <EntityLinker value={form.linkedEntityIds || []} onChange={(vals) => update({ linkedEntityIds: vals })} />
        </div>
      </div>

      {extractionState && extractionState !== 'loading' && (
        <EntityExtractionReview
          suggestions={extractionState.suggestions}
          degraded={extractionState.degraded}
          reason={extractionState.reason}
          articleTitle={form.title}
          articleImage={typeof form.image === 'string' ? form.image : imagePreview}
          onConfirm={handleExtractionConfirm}
          onSkip={handleExtractionSkip}
        />
      )}

      {/* Preview modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm overflow-y-auto p-4 md:p-8">
          <div className="max-w-3xl mx-auto bg-black border border-gray-800 rounded-2xl overflow-hidden">
            <div className="sticky top-0 bg-[#0A0A0A] border-b border-gray-800 px-6 py-4 flex items-center justify-between z-10">
              <span className="text-sm font-semibold text-gray-400">Preview</span>
              <button onClick={() => setShowPreview(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>
            <article className="p-6 md:p-10">
              <span className="inline-block text-xs font-semibold text-black bg-yellow-500 px-3 py-1.5 rounded-full">{form.category}</span>
              <h1 className="text-3xl md:text-4xl font-semibold mt-4 mb-3">{form.title || 'Untitled'}</h1>
              <div className="flex items-center gap-3 text-sm text-gray-400 mb-6">
                <span>{form.author}</span><span>·</span><span>{form.date}</span><span>·</span><span>{form.readTime}</span>
              </div>
              {imagePreview && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={imagePreview} alt={form.title} className="w-full rounded-xl mb-8" />
              )}
              <div className="article-body" dangerouslySetInnerHTML={{ __html: preventHyphenBreaks(form.content) }} />
            </article>
          </div>
        </div>
      )}
    </div>
  );
}
