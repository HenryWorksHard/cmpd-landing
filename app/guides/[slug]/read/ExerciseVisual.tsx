'use client';

import { useMediaExists } from '../../../_components/useMediaExists';

// The exercise's picture, or Eddy doing it once that clip exists.
//
// Video slot: /media/guide-<id>-<n>.mp4, silent until the file is there. The
// picture stays as its poster, so nothing jumps when the clip loads.

export default function ExerciseVisual({ picture, video, label }: { picture: string; video: string; label: string }) {
  const hasVideo = useMediaExists(video);
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-900">
      {hasVideo ? (
        <video
          src={video}
          poster={picture}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={label}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={picture}
          alt={label}
          width={1200}
          height={900}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}
