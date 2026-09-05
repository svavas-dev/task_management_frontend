/**
 * Safely sanitizes external URLs to prevent DOM-based XSS (e.g., javascript:, data: URIs).
 * Only allows http: and https: protocols.
 */
export function sanitizeExternalUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (!trimmed) return '#';

  // If it starts with an explicit protocol other than http/https, reject immediately
  if (/^[a-zA-Z0-9+.-]+:/i.test(trimmed)) {
    if (!/^https?:\/\//i.test(trimmed)) {
      return '#';
    }
  }

  const parsedUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(parsedUrl);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    return '#';
  }

  return '#';
}
