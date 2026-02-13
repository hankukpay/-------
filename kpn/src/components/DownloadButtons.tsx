"use client";

import { useState } from "react";

export interface DownloadLink {
  label: string;
  href: string;
  variant?: "primary" | "secondary";
}

interface DownloadButtonsProps {
  links: DownloadLink[];
}

export function DownloadButtons({ links }: DownloadButtonsProps) {
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);

  const handlePlaceholderClick = (label: string) => {
    setPendingMessage(`"${label}" 다운로드 링크를 준비 중입니다.`);
    setTimeout(() => setPendingMessage(null), 3000);
  };

  return (
    <div>
      {links.map((link, index) => {
        const isPlaceholder = link.href.startsWith("#");
        const className = `download-btn ${link.variant === "secondary" ? "download-btn-secondary" : ""}`;

        if (isPlaceholder) {
          return (
            <button
              key={index}
              onClick={() => handlePlaceholderClick(link.label)}
              className={className}
              aria-label={`${link.label} (준비 중)`}
            >
              {link.label}
            </button>
          );
        }

        return (
          <a
            key={index}
            href={link.href}
            download
            className={className}
            aria-label={`${link.label} 다운로드`}
          >
            {link.label}
          </a>
        );
      })}
      {pendingMessage && (
        <p
          className="text-sm text-amber-600 mt-2"
          role="status"
          aria-live="polite"
        >
          {pendingMessage}
        </p>
      )}
    </div>
  );
}
