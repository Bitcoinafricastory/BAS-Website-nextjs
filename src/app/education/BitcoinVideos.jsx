'use client';
import Image from 'next/image';

import { useState } from 'react';
import { Clock, Play } from 'lucide-react';

function getEmbedUrl(url) {
  if (!url) return null;
  try {
    const u = url.trim();
    if (u.includes('youtube.com/embed') || u.includes('youtube-nocookie.com/embed')) return u;
    const watchMatch = u.match(/[?&]v=([\w-]+)/);
    if (watchMatch && watchMatch[1]) return `https://www.youtube.com/embed/${watchMatch[1]}`;
    const shortMatch = u.match(/youtu\.be\/(\w[-\w]*)/i);
    if (shortMatch && shortMatch[1]) return `https://www.youtube.com/embed/${shortMatch[1]}`;
    if (u.startsWith('http')) return u;
    return null;
  } catch {
    return null;
  }
}

// Lengths are often saved as a bare number of minutes.
const length = (d) => (/^\d+$/.test(String(d || '').trim()) ? `${String(d).trim()} min` : d);

export default function BitcoinVideos({ videos = [] }) {
  const [activeVideo, setActiveVideo] = useState(videos[0] || null);

  if (videos.length === 0) return null;

  const currentVideo = activeVideo || videos[0];
  const embedSrc = getEmbedUrl(currentVideo?.embedUrl);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24" aria-labelledby="vid-h">
      <div className="mb-5 sm:mb-6"><h2 id="vid-h" className="text-[26px] sm:text-[40px] leading-[1.1] !tracking-[-0.03em]">Watch and learn</h2><p className="nl-sub mt-1.5">Bitcoin lessons to watch at your own pace.</p></div>
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8 lg:gap-10">
        {/* Player + details */}
        <div>
          <div className="relative aspect-video nl-img rounded-[20px] overflow-hidden">
            {embedSrc ? (
              <iframe className="w-full h-full" src={`${embedSrc}${embedSrc.includes('?') ? '&' : '?'}autoplay=0&controls=1&modestbranding=1`} title={currentVideo.title} allowFullScreen />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <p className="nl-mute text-sm text-center px-6">Invalid video URL. Please check the embed URL in the dashboard.</p>
              </div>
            )}
          </div>

          <div className="mt-6 sm:mt-8">
            {currentVideo.category && <span className="nl-tag !bg-[var(--nl-raise)] mb-3">{currentVideo.category}</span>}
            <h3 className="text-xl sm:text-2xl leading-tight mt-3 mb-3">{currentVideo.title}</h3>

            <div className="flex items-center gap-2 mb-4 nl-mute text-sm">
              <Clock className="w-4 h-4" />
              <span>{length(currentVideo.duration)}</span>
            </div>

            {currentVideo.description && (
              <p className="nl-text2 leading-relaxed max-w-2xl">{currentVideo.description}</p>
            )}
          </div>
        </div>

        {/* Curriculum */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base">All lessons</h3>
            <span className="text-sm nl-mute">{videos.length} {videos.length === 1 ? 'module' : 'modules'}</span>
          </div>

          <div className="flex lg:flex-col gap-3 lg:gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 -mx-4 lg:mx-0 px-4 lg:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {videos.map((video) => {
              const isActive = currentVideo.id === video.id;
              return (
                <button
                  key={video.id}
                  onClick={() => setActiveVideo(video)}
                  className={`group flex-shrink-0 w-[240px] lg:w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors duration-200 ${
                    isActive ? 'bg-[var(--nl-soft)] border-[var(--nl-y)]' : 'bg-[var(--nl-card)] border-[var(--nl-line)] hover:border-[var(--nl-line2)]'
                  }`}
                >
                  <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden nl-img">
                    {video.thumbnailUrl && (
                      <Image
                        src={video.thumbnailUrl}
                        alt=""
                        fill
                        sizes="64px"
                        className={`object-cover transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}
                      />
                    )}
                    {!isActive && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/0 transition-colors">
                        <Play size={16} className="text-white/80" fill="currentColor" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold leading-snug line-clamp-2">{video.title}</h4>
                    <div className="flex items-center gap-1.5 text-xs nl-mute mt-1">
                      <Clock className="w-3 h-3" />
                      {length(video.duration)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
