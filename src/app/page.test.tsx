// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import HomePage from './page';
import { useAuthStore } from '@/lib/store/auth';
import { renderWithQuery } from '@/lib/test-utils/renderWithQuery';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const getMyNotifications = vi.fn();
vi.mock('@/lib/api/notifications', () => ({
  getMyNotifications: (...args: unknown[]) => getMyNotifications(...args),
}));

/* 서버 컴포넌트라 엘리먼트를 먼저 await 한 뒤 렌더한다.
 * 목록(MerchantList)은 Suspense 안의 async 서버 컴포넌트라 클라이언트 렌더러에서는 풀리지 않는다
 * — 여기서는 그 바깥 껍데기(탭·스켈레톤)만 검증하고, 목록 자체는 MerchantList.test.tsx에서 다룬다. */
async function renderPage(searchParams: { category?: string } = {}) {
  return renderWithQuery(await HomePage({ searchParams: Promise.resolve(searchParams) }));
}

beforeEach(() => {
  getMyNotifications.mockReset();
  getMyNotifications.mockResolvedValue([]);
  useAuthStore.setState({
    accessToken: null,
    refreshToken: null,
    user: null,
    role: null,
    isAuthenticated: false,
  });
});

describe('HomePage', () => {
  it('카테고리 탭은 category 쿼리를 바꾸는 링크다', async () => {
    await renderPage();

    expect(screen.getByRole('link', { name: '전체' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: '펜션' })).toHaveAttribute('href', '/?category=PENSION');
    expect(screen.getByRole('link', { name: '클래스' })).toHaveAttribute('href', '/?category=CLASS');
    expect(screen.getByRole('link', { name: '시설' })).toHaveAttribute('href', '/?category=FACILITY');
  });

  it('category 쿼리에 해당하는 탭을 선택 상태로 표시한다', async () => {
    await renderPage({ category: 'CLASS' });

    expect(screen.getByRole('link', { name: '클래스' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: '전체' })).not.toHaveAttribute('aria-current');
  });

  it('모르는 category 값은 전체 탭으로 떨어뜨린다', async () => {
    await renderPage({ category: 'UNKNOWN' });

    expect(screen.getByRole('link', { name: '전체' })).toHaveAttribute('aria-current', 'page');
  });

  it('목록을 기다리는 동안 탭과 함께 스켈레톤을 보여준다', async () => {
    await renderPage();

    expect(screen.getByRole('link', { name: '전체' })).toBeInTheDocument();
    expect(screen.getByLabelText('업체 이름 검색')).toBeDisabled();
  });
});
