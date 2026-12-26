"use client";

import Image from "next/image";
import { useState } from "react";

type AboutMemberAvatarProps = {
  imageUrl?: string;
  alt: string;
};

export function AboutMemberAvatar({ imageUrl, alt }: AboutMemberAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(imageUrl) && failedUrl !== imageUrl;

  return (
    <span className="about-member-avatar">
      {showImage && imageUrl ? (
        <Image
          src={imageUrl}
          alt={alt}
          fill
          sizes="136px"
          className="object-cover"
          onError={() => setFailedUrl(imageUrl)}
        />
      ) : (
        <span aria-hidden="true" className="about-member-avatar-fallback">
          <svg
            viewBox="0 0 96 96"
            fill="none"
            className="about-member-avatar-icon"
            aria-hidden="true"
          >
            <circle cx="48" cy="48" r="42" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1.5" />
            <circle
              cx="48"
              cy="48"
              r="35"
              stroke="currentColor"
              strokeOpacity="0.24"
              strokeWidth="1.5"
              strokeDasharray="2.5 5"
              strokeLinecap="round"
            />
            <circle cx="48" cy="48" r="29" fill="currentColor" fillOpacity="0.1" />
            <circle cx="48" cy="39" r="11" fill="currentColor" fillOpacity="0.96" />
            <path
              d="M27 79.5c0-12.4 9.4-20.5 21-20.5s21 8.1 21 20.5c0 1.4-1.1 2.5-2.5 2.5h-37C28.1 82 27 80.9 27 79.5Z"
              fill="currentColor"
              fillOpacity="0.96"
            />
            <path
              d="M73.5 19.5c.8 4.2 2.8 6.2 7 7-4.2.8-6.2 2.8-7 7-.8-4.2-2.8-6.2-7-7 4.2-.8 6.2-2.8 7-7Z"
              fill="currentColor"
              fillOpacity="0.9"
            />
            <circle cx="20.5" cy="33" r="2" fill="currentColor" fillOpacity="0.55" />
          </svg>
        </span>
      )}
    </span>
  );
}
