"use client";

import DOMPurify from "isomorphic-dompurify";
import type { ElementType } from "react";

interface SafeHtmlProps {
  html: string;
  className?: string;
  as?: ElementType;
}

// Whitelist of allowed HTML tags and attributes for FAQ/Guide content
const ALLOWED_TAGS = [
  "strong",
  "b",
  "em",
  "i",
  "br",
  "p",
  "span",
  "ul",
  "ol",
  "li",
  "h5",
  "h6",
  "div",
  "hr",
];

const ALLOWED_ATTR = ["style", "class"];

export function SafeHtml({
  html,
  className,
  as: Component = "div",
}: SafeHtmlProps) {
  const sanitizedHtml = DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_ARIA_ATTR: false,
    ALLOW_DATA_ATTR: false,
  });

  return (
    <Component
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}

// Lightweight version for simple inline HTML (only <strong> and <br>)
export function SafeInlineHtml({
  html,
  className,
}: {
  html: string;
  className?: string;
}) {
  const sanitizedHtml = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["strong", "b", "br"],
    ALLOWED_ATTR: [],
  });

  return (
    <li
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}
