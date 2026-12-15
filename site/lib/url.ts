/**
 * Base-path aware links. import.meta.env.BASE_URL is "/" in every current
 * deploy, but any prefix such as "/livermetabolism-site/" works (it always ends
 * with "/" because astro.config sets trailingSlash: 'always').
 */
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** `url('/people/')` -> `/people/` or `/livermetabolism-site/people/`. */
export function url(path: string): string {
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

/** `asset('image/people/128/x.webp')` -> `/assets/image/people/128/x.webp` (+ base). */
export function asset(relPath: string): string {
  return url(`/assets/${relPath.replace(/^\/+/, '')}`);
}

/**
 * For free-text data fields (`slides`, `link`, …) that hold either a
 * root-absolute site path (e.g. '/assets/pdf/x.pdf', a leftover from the
 * pre-base-path data) or a fully external URL. Root-absolute paths get the
 * base prefix via `url()`; everything else (http(s):, mailto:, #anchor,
 * protocol-relative //) passes through unchanged.
 *
 * This trusts its input to come from `data/*.yml` (validated by
 * src/data.py and site/lib/schemas.ts, both closed to arbitrary user
 * input); it does not check the scheme of a non-root-relative href before
 * passing it through. If this is ever fed anything else (e.g. user input),
 * it needs a scheme allow-list (http:, https:, mailto:, tel:, #, //) first
 * to avoid emitting a `javascript:` or similar href.
 */
export function link(href: string): string {
  return /^\/(?!\/)/.test(href) ? url(href) : href;
}
