// XSS Input Sanitizer
export function sanitizeInput(str = "") {
  return String(str)
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .trim();
}

// Client-Side Sliding Window Rate Limiter
const buckets = new Map();
export function checkRateLimit(actionKey, maxAttempts = 6, windowMs = 60000) {
  const now = Date.now();
  const history = (buckets.get(actionKey) || []).filter((t) => now - t < windowMs);
  if (history.length >= maxAttempts) {
    return { allowed: false, retryAfterSec: Math.ceil((windowMs - (now - history[0])) / 1000) };
  }
  history.push(now);
  buckets.set(actionKey, history);
  return { allowed: true };
}

// Clean SEO URL Slug Generator
export function toSlug(text = "") {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
