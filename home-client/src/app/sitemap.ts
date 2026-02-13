import { routing } from '@/i18n/routing';
import { getServerSideURL } from '@/utilities/getURL';
import { MetadataRoute } from 'next';

const STATIC_LOCALE_PATHS: Array<{ path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }> = [
  { path: '', changeFrequency: 'daily', priority: 1 },
  { path: '/events', changeFrequency: 'daily', priority: 0.9 },
  { path: '/categories', changeFrequency: 'daily', priority: 0.8 },
  { path: '/introduction/brand-story', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/introduction/staff', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/products/search', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/posts', changeFrequency: 'daily', priority: 0.8 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getServerSideURL().replace(/\/$/, '');
  const lastModified = new Date();

  return routing.locales.flatMap((locale) =>
    STATIC_LOCALE_PATHS.map(({ path, changeFrequency, priority }) => ({
      url: `${baseUrl}/${locale}${path}`,
      lastModified,
      changeFrequency,
      priority,
    })),
  );
}
