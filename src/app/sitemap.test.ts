import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MerchantSummary } from '@/lib/types/merchant';

const getAllMerchantsOnServer = vi.fn<() => Promise<MerchantSummary[]>>();

vi.mock('@/lib/api/server', () => ({
  getAllMerchantsOnServer: () => getAllMerchantsOnServer(),
}));

const { default: sitemap } = await import('./sitemap');

const STATIC_URLS = [
  'http://localhost:3333',
  'http://localhost:3333/login',
  'http://localhost:3333/signup',
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe('sitemap', () => {
  it('정적 공개 경로와 업체 상세 경로를 함께 반환한다', async () => {
    getAllMerchantsOnServer.mockResolvedValue([
      { id: 1, name: '바다펜션', type: 'PENSION' },
      { id: 7, name: '도자기 클래스', type: 'CLASS' },
    ]);

    const routes = await sitemap();

    expect(routes.map((r) => r.url)).toEqual([
      ...STATIC_URLS,
      'http://localhost:3333/owners/1',
      'http://localhost:3333/owners/7',
    ]);
  });

  it('업체가 없으면 정적 경로만 반환한다', async () => {
    getAllMerchantsOnServer.mockResolvedValue([]);

    const routes = await sitemap();

    expect(routes.map((r) => r.url)).toEqual(STATIC_URLS);
  });

  it('업체 목록 조회가 실패해도 정적 경로는 유지한다', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    getAllMerchantsOnServer.mockRejectedValue(new Error('백엔드 다운'));

    const routes = await sitemap();

    expect(routes.map((r) => r.url)).toEqual(STATIC_URLS);
    expect(consoleError).toHaveBeenCalled();
  });
});
