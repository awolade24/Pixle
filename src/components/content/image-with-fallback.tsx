"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { imageCandidates } from "@/config/images";

export function ImageWithFallback({
  src,
  alt,
  sizes,
  priority = false,
  fallback,
  className = "object-cover",
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  fallback: ReactNode;
  className?: string;
}) {
  const candidates = imageCandidates(src);
  const [failedSource, setFailedSource] = useState({ src, index: 0 });
  const candidateIndex = failedSource.src === src ? failedSource.index : 0;

  if (candidateIndex >= candidates.length) return fallback;

  return (
    <Image
      alt={alt}
      className={className}
      fill
      onError={() =>
        setFailedSource((current) => ({
          src,
          index: (current.src === src ? current.index : 0) + 1,
        }))
      }
      priority={priority}
      sizes={sizes}
      src={candidates[candidateIndex]}
    />
  );
}
