import { collection, getDocsFromServer, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

function serializeDates(data) {
  const out = { ...data };
  for (const key of Object.keys(out)) {
    const val = out[key];
    if (val && typeof val.toDate === 'function') out[key] = val.toDate().toISOString();
  }
  return out;
}

// Reads a collection, trying up to three times. Throws when Firestore cannot be
// reached. (Plain getDocs answers "no documents" when offline, which looks the
// same as an empty collection.)
async function readCollection(name, orderField) {
  const ref = collection(db, name);
  const q = orderField ? query(ref, orderBy(orderField, 'desc')) : ref;
  for (let attempt = 1; ; attempt += 1) {
    try {
      const snap = await getDocsFromServer(q);
      return snap.docs.map((d) => ({ id: d.id, ...serializeDates(d.data()) }));
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, attempt * 1000));
    }
  }
}

async function fetchCollection(name, orderField) {
  try {
    return await readCollection(name, orderField);
  } catch (err) {
    console.warn(`fetchCollection(${name}): could not fetch`, err);
    return [];
  }
}

// On the live site, a page that fails to refresh keeps its last good version,
// so let the error through there. A build has no earlier version to keep.
const KEEP_LAST_GOOD = process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build';

// The last Bitcoin Diploma cohort that has finished. Raise it after each
// graduation: a program titled "... Cohort 7" then stops being offered.
export const LAST_FINISHED_COHORT = 8;
export function isClosedCohort(program) {
  const n = Number(/cohort\s*(\d+)/i.exec(program?.title || '')?.[1]);
  return n > 0 && n <= LAST_FINISHED_COHORT;
}

export async function getAllEducationPrograms() {
  return fetchCollection('education_programs', 'createdAt');
}

export async function getEducationProgramById(id) {
  try {
    const snap = await getDoc(doc(db, 'education_programs', id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...serializeDates(snap.data()) };
  } catch (err) {
    console.warn(`getEducationProgramById(${id}): could not fetch`, err);
    return null;
  }
}

export async function getAllOtherPrograms() {
  return fetchCollection('other_programs', 'createdAt');
}

export async function getOtherProgramById(id) {
  try {
    const snap = await getDoc(doc(db, 'other_programs', id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...serializeDates(snap.data()) };
  } catch (err) {
    console.warn(`getOtherProgramById(${id}): could not fetch`, err);
    return null;
  }
}

export async function getEducationData() {
  const read = KEEP_LAST_GOOD ? readCollection : fetchCollection;
  const [testimonials, whyBitcoinVideo, programs, otherPrograms, videos, resources] = await Promise.all([
    read('educationTestimonials'),
    read('whyBitcoinVideo'),
    read('education_programs', 'createdAt'),
    read('other_programs', 'createdAt'),
    read('bitcoin_videos', 'createdAt'),
    read('bitcoin_resources', 'createdAt'),
  ]);

  return {
    testimonials,
    videoData: whyBitcoinVideo[0] || null,
    programs,
    otherPrograms,
    videos,
    resources,
  };
}
