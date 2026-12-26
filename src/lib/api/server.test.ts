import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getAllMerchantsOnServer, getMerchantOnServer } from './server';
import type { MerchantSummary } from '@/lib/types/merchant';
import type { PageResponse } from '@/lib/types/common';

const BASE = 'http://localhost:8081/api/v1';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function merchantPage(
  ids: number[],
  page: number,
  totalPages: number
): PageResponse<MerchantSummary> {
  return {
    content: ids.map((id) => ({ id, name: `업체 ${id}`, type: 'PENSION' })),
    totalElements: totalPages * ids.length,
    totalPages,
    size: 100,
    page,
  };
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getMerchantOnServer', () => {
  it('404면 null을 반환한다', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 404));

    await expect(getMerchantOnServer(9)).resolves.toBeNull();
    expect(fetchMock.mock.calls[0][0]).toBe(`${BASE}/merchants/9`);
  });

  it('404가 아닌 실패는 throw한다', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 500));

    await expect(getMerchantOnServer(1)).rejects.toThrow('500');
  });
});

describe('getAllMerchantsOnServer', () => {
  it('마지막 페이지까지 따라가며 업체를 모은다', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(merchantPage([1, 2], 0, 2)))
      .mockResolvedValueOnce(jsonResponse(merchantPage([3, 4], 1, 2)));

    const merchants = await getAllMerchantsOnServer();

    expect(merchants.map((m) => m.id)).toEqual([1, 2, 3, 4]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toBe(`${BASE}/merchants?page=0&size=100`);
    expect(fetchMock.mock.calls[1][0]).toBe(`${BASE}/merchants?page=1&size=100`);
  });

  it('업체가 하나도 없으면 빈 배열을 반환하고 추가 요청을 하지 않는다', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(merchantPage([], 0, 0)));

    await expect(getAllMerchantsOnServer()).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('페이지가 아무리 많아도 상한(20페이지)까지만 요청한다', async () => {
    fetchMock.mockImplementation((url: string) => {
      const page = Number(new URL(url).searchParams.get('page'));
      return Promise.resolve(jsonResponse(merchantPage([page], page, 1000)));
    });

    const merchants = await getAllMerchantsOnServer();

    expect(fetchMock).toHaveBeenCalledTimes(20);
    expect(merchants).toHaveLength(20);
  });

  it('조회가 실패하면 throw한다', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 503));

    await expect(getAllMerchantsOnServer()).rejects.toThrow('503');
  });
});
