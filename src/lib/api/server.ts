import { cache } from 'react';
import type { MerchantDetail } from '@/lib/types/merchant';

/* 서버 컴포넌트·generateMetadata에서 쓰는 백엔드 호출.
 *
 * 브라우저용 axios 클라이언트(`./axios`)는 baseURL이 '/api/v1' 상대경로라 next.config.ts의
 * rewrites 프록시에 의존한다. 서버에서는 상대경로를 풀 수 없으므로, rewrites와 동일한 매핑으로
 * 백엔드 주소를 직접 호출한다. 두 곳이 어긋나지 않게 서비스 주소는 같은 환경변수를 쓴다.
 *
 * 인증이 필요한 엔드포인트는 여기에 두지 않는다 — 토큰이 zustand/localStorage에 있어 서버에서
 * 읽을 수 없다. 공개 데이터만 서버에서 받아오고, 나머지는 클라이언트 컴포넌트에 맡긴다. */

const RESERVATION_SERVICE_URL = process.env.RESERVATION_SERVICE_URL ?? 'http://localhost:8081';

/** 브라우저 axios 클라이언트와 동일한 타임아웃 */
const TIMEOUT_MS = 10_000;

/** 404는 null로, 그 밖의 실패는 throw — 호출 측에서 notFound()와 error.tsx로 나눠 처리한다. */
async function getJson<T>(url: string): Promise<T | null> {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GET ${url} 실패 (${res.status})`);

  return (await res.json()) as T;
}

/** GET /api/v1/merchants/:id — 공개 업체 상세.
 *  generateMetadata와 페이지 본문에서 같은 요청을 하므로 cache()로 요청당 한 번만 호출한다. */
export const getMerchantOnServer = cache(
  (id: number): Promise<MerchantDetail | null> =>
    getJson<MerchantDetail>(`${RESERVATION_SERVICE_URL}/api/v1/merchants/${id}`)
);
