const LANDING_BASE_PATH = '/landings';

export function buildLandingPath(slug: string) {
  const normalizedSlug = slug?.replace(/^\/+|\/+$/g, '');
  if (!normalizedSlug) return null;

  return `${LANDING_BASE_PATH}/${normalizedSlug}`;
}
