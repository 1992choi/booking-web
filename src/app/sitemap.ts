import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/constants/site';

// 업체 상세(/owners/{id})는 인증 없이 열람 가능한 공개 페이지지만, 지금은 정적 공개 경로만 등록한다.
// 서버에서 백엔드를 직접 호출하는 통로는 `src/lib/api/server.ts`에 생겼으므로, 거기에 업체 목록
// 조회를 추가하면 전체 업체 상세 경로를 포함시킬 수 있다 — 다만 sitemap이 백엔드에 의존하게 되어
// 빌드/요청 시점에 백엔드가 떠 있어야 한다는 점을 감안해야 한다.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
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
}
