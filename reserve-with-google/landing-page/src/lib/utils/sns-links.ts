export function toLineLink(value?: string | null): string | undefined {
  if (!value) return undefined;
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v; // already a URL
  return `https://line.me/R/ti/p/${encodeURIComponent(v)}`;
}

export function toWhatsAppLink(value?: string | null): string | undefined {
  if (!value) return undefined;
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v; // already a URL

  if (/[A-Za-z]/.test(v)) {
    const code = v.replace(/[^A-Za-z0-9_-]/g, '');
    if (code) return `https://wa.me/message/${encodeURIComponent(code)}`;
  }

  const digits = v.replace(/[^\d]/g, '');
  if (!digits) return undefined;
  return `https://wa.me/${digits}`;
}

