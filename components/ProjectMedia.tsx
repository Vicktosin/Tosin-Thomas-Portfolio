"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { ProjectMedia as Media } from "@/lib/projects";

export default function ProjectMedia({
  media,
  sizes,
  priority = false,
}: {
  media: Media;
  sizes: string;
  priority?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Videos loop silently like a GIF, except for visitors who asked for less motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videoRef.current?.pause();
    }
  }, []);

  return (
    <div className="relative h-full min-h-[260px] overflow-hidden bg-slate-900 sm:min-h-[320px]">
      {media.type === "video" ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={media.poster}
          aria-label={media.alt}
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src={media.src} />
        </video>
      ) : (
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes={sizes}
          priority={priority}
          // The optimizer would flatten a GIF to one frame, so serve it as-is.
          unoptimized={media.src.toLowerCase().endsWith(".gif")}
          className="object-cover object-left-top transition-transform duration-700 group-hover:scale-[1.03]"
        />
      )}
    </div>
  );
}
