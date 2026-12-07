"use client";

import { useLayoutEffect, useState } from "react";

export function YouTube({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  useLayoutEffect(() => () => setPlaying(false), []);
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-ink shadow-sm">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          className="absolute inset-0 size-full"
        />
      ) : (
        <button onClick={() => setPlaying(true)} aria-label={`Xem ${title}`} className="group absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh bìa YouTube, không cần qua bộ tối ưu ảnh */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover" />
          <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/70 text-white ring-1 ring-white/20 transition duration-300 group-hover:scale-110 group-hover:bg-brand">
            <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 size-7" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
          </span>
        </button>
      )}
    </div>
  );
}
