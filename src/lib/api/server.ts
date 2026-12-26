import { cache } from 'react';
import type { MerchantDetail, MerchantSummary } from '@/lib/types/merchant';
import type { PageResponse } from '@/lib/types/common';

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

/** 업체 목록을 끝까지 따라갈 때 쓰는 페이지 크기와 안전 상한.
 *  업체 수가 많아져도 sitemap 생성이 무한정 길어지지 않도록 최대 2,000개까지만 모은다. */
const MERCHANT_PAGE_SIZE = 100;
const MERCHANT_MAX_PAGES = 20;

/** GET /api/v1/merchants — 공개 업체 목록 전체(페이지를 끝까지 따라가며 합친다).
 *  "모든 업체 경로"가 필요한 sitemap 생성용. 실패 시 throw하므로 호출 측에서 폴백을 정해야 한다. */
export const getAllMerchantsOnServer = cache(async (): Promise<MerchantSummary[]> => {
  const merchants: MerchantSummary[] = [];

  for (let page = 0; page < MERCHANT_MAX_PAGES; page += 1) {
    const result = await getJson<PageResponse<MerchantSummary>>(
      `${RESERVATION_SERVICE_URL}/api/v1/merchants?page=${page}&size=${MERCHANT_PAGE_SIZE}`
    );
    // 목록 엔드포인트가 404를 줄 일은 없지만 getJson 계약상 null이 가능하다.
    if (!result) break;

    merchants.push(...result.content);
    if (page >= result.totalPages - 1) break;
  }

  return merchants;
});
