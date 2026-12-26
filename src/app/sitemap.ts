import type { MetadataRoute } from 'next';
import { getAllMerchantsOnServer } from '@/lib/api/server';
import { SITE_URL } from '@/lib/constants/site';

// 업체 상세(/owners/{id})는 인증 없이 열람 가능한 공개 페이지라 sitemap에 포함한다.
// 목록을 백엔드에서 받아오므로 sitemap 생성 시점에 백엔드가 떠 있어야 하지만, 죽어 있어도
// 빌드와 sitemap 자체가 깨지지는 않도록 정적 경로만으로 폴백한다.
export const revalidate = 3600;

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  {
    url: SITE_URL,
    changeFrequency: 'daily',
    priority: 1,
  },
  {
    url: `${SITE_URL}/login`,
    changeFrequency: 'yearly',
    priority: 0.3,
  },
  {
    url: `${SITE_URL}/signup`,
    changeFrequency: 'yearly',
    priority: 0.3,
  },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let merchantRoutes: MetadataRoute.Sitemap = [];

  try {
    const merchants = await getAllMerchantsOnServer();
    merchantRoutes = merchants.map((merchant) => ({
      url: `${SITE_URL}/owners/${merchant.id}`,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));
  } catch (err) {
    console.error('[sitemap] 업체 목록 조회 실패 — 정적 경로만 포함한다', err);
  }

  return [...STATIC_ROUTES, ...merchantRoutes];
}
