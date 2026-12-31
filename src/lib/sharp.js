import sharp from 'sharp';

// The site runs on a small server (1 GB or less), so photo resizing is kept
// lean: no in-memory cache of decoded photos, and one thread per photo.
// Without this, a burst of uncached photos pushed the server past 512 MB;
// with it, the same burst peaks around 350 MB. Always import sharp from here.
sharp.cache(false);
sharp.concurrency(1);

export default sharp;
