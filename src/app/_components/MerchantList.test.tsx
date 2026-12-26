// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MerchantList } from './MerchantList';
import type { CategoryFilter } from './categories';
import { renderWithQuery } from '@/lib/test-utils/renderWithQuery';
import { mockIntersectionObserver } from '@/lib/test-utils/mockIntersectionObserver';
import type { MerchantSummary } from '@/lib/types/merchant';
import type { PageResponse } from '@/lib/types/common';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const getMerchantsFirstPageOnServer = vi.fn();
vi.mock('@/lib/api/server', () => ({
  getMerchantsFirstPageOnServer: (...args: unknown[]) => getMerchantsFirstPageOnServer(...args),
}));

const getMerchants = vi.fn();
vi.mock('@/lib/api/merchants', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/merchants')>()),
  getMerchants: (...args: unknown[]) => getMerchants(...args),
}));

const merchants: MerchantSummary[] = [
  { id: 1, name: '한적한 펜션', type: 'PENSION' },
  { id: 2, name: '요가 클래스', type: 'CLASS' },
];

function page(
  content: MerchantSummary[],
  overrides: Partial<PageResponse<MerchantSummary>> = {}
): PageResponse<MerchantSummary> {
  return { content, totalElements: content.length, totalPages: 1, size: 10, page: 0, ...overrides };
}

/** 서버 컴포넌트라 엘리먼트를 먼저 await 한 뒤 렌더한다. */
async function renderList(category: CategoryFilter = 'ALL') {
  return renderWithQuery(await MerchantList({ category }));
}

beforeEach(() => {
  getMerchantsFirstPageOnServer.mockReset();
  getMerchantsFirstPageOnServer.mockResolvedValue(page(merchants));
  getMerchants.mockReset();
});

describe('MerchantList', () => {
  it('서버에서 받은 첫 페이지를 브라우저 조회 없이 보여준다', async () => {
    await renderList();

    expect(screen.getByText('한적한 펜션')).toBeInTheDocument();
    expect(screen.getByText('요가 클래스')).toBeInTheDocument();
    expect(getMerchantsFirstPageOnServer).toHaveBeenCalledWith(undefined);
    expect(getMerchants).not.toHaveBeenCalled();
  });

  it('카테고리가 지정되면 서버 조회에 type을 넘긴다', async () => {
    getMerchantsFirstPageOnServer.mockResolvedValue(page([merchants[1]]));

    await renderList('CLASS');

    expect(getMerchantsFirstPageOnServer).toHaveBeenCalledWith('CLASS');
    expect(screen.getByText('요가 클래스')).toBeInTheDocument();
    expect(screen.queryByText('한적한 펜션')).not.toBeInTheDocument();
  });

  it('전체 탭에서는 탭에 없는 유형을 걸러낸다', async () => {
    getMerchantsFirstPageOnServer.mockResolvedValue(
      page([...merchants, { id: 9, name: '정체불명', type: 'UNKNOWN' as MerchantSummary['type'] }]),
    );

    await renderList();

    expect(screen.getByText('한적한 펜션')).toBeInTheDocument();
    expect(screen.queryByText('정체불명')).not.toBeInTheDocument();
  });

  it('이름 검색은 불러온 목록 안에서 걸러낸다', async () => {
    await renderList();

    await userEvent.type(screen.getByLabelText('업체 이름 검색'), '요가');

    expect(screen.getByText('요가 클래스')).toBeInTheDocument();
    expect(screen.queryByText('한적한 펜션')).not.toBeInTheDocument();
    expect(screen.queryByText('검색 결과가 없습니다.')).not.toBeInTheDocument();
  });

  it('검색 결과가 없으면 안내 문구를 보여준다', async () => {
    await renderList();

    await userEvent.type(screen.getByLabelText('업체 이름 검색'), '없는업체');

    expect(screen.getByText('검색 결과가 없습니다.')).toBeInTheDocument();
  });

  it('목록이 비어 있으면 안내 문구를 보여준다', async () => {
    getMerchantsFirstPageOnServer.mockResolvedValue(page([], { totalPages: 0 }));

    await renderList();

    expect(screen.getByText('해당 유형의 업체가 없습니다.')).toBeInTheDocument();
  });

  it('다음 페이지가 있으면 스크롤로 화면에 들어왔을 때 브라우저에서 이어 받는다', async () => {
    const io = mockIntersectionObserver();
    getMerchantsFirstPageOnServer.mockResolvedValue(page(merchants, { totalPages: 2 }));
    await renderList();

    getMerchants.mockResolvedValueOnce(
      page([{ id: 3, name: '테니스장', type: 'FACILITY' }], { page: 1, totalPages: 2 }),
    );
    io.trigger();

    expect(await screen.findByText('테니스장')).toBeInTheDocument();
    expect(getMerchants).toHaveBeenCalledWith(undefined, 1);
  });

  it('다음 페이지 조회가 실패해도 이미 받은 목록은 유지한다', async () => {
    const io = mockIntersectionObserver();
    getMerchantsFirstPageOnServer.mockResolvedValue(page(merchants, { totalPages: 2 }));
    await renderList();

    getMerchants.mockRejectedValue(new Error('network error'));
    io.trigger();

    expect(await screen.findByText('업체를 더 불러오지 못했습니다.')).toBeInTheDocument();
    expect(screen.getByText('한적한 펜션')).toBeInTheDocument();
  });

  it('서버 조회가 실패하면 에러 경계로 전파한다', async () => {
    getMerchantsFirstPageOnServer.mockRejectedValue(new Error('backend down'));

    await expect(renderList()).rejects.toThrow('backend down');
  });
});
