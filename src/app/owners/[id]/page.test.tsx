// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MerchantPublicDetailPage, { generateMetadata } from './page';
import { useAuthStore } from '@/lib/store/auth';
import { renderWithQuery } from '@/lib/test-utils/renderWithQuery';

const push = vi.fn();
const notFound = vi.fn(() => {
  throw new Error('NEXT_NOT_FOUND');
});
vi.mock('next/navigation', () => ({
  notFound: () => notFound(),
  usePathname: () => '/owners/1',
  useRouter: () => ({ push }),
}));

const getMerchantOnServer = vi.fn();
vi.mock('@/lib/api/server', () => ({
  getMerchantOnServer: (...args: unknown[]) => getMerchantOnServer(...args),
}));

const getAvailableTimes = vi.fn();
vi.mock('@/lib/api/resources', () => ({
  getAvailableTimes: (...args: unknown[]) => getAvailableTimes(...args),
}));

const createReservation = vi.fn();
vi.mock('@/lib/api/reservations', () => ({
  createReservation: (...args: unknown[]) => createReservation(...args),
}));

const getReviewsByMerchant = vi.fn();
const updateReview = vi.fn();
const deleteReview = vi.fn();
vi.mock('@/lib/api/reviews', () => ({
  getReviewsByMerchant: (...args: unknown[]) => getReviewsByMerchant(...args),
  updateReview: (...args: unknown[]) => updateReview(...args),
  deleteReview: (...args: unknown[]) => deleteReview(...args),
}));

const getMyNotifications = vi.fn();
vi.mock('@/lib/api/notifications', () => ({
  getMyNotifications: (...args: unknown[]) => getMyNotifications(...args),
}));

const merchant = {
  id: 1,
  name: '한적한 펜션',
  phone: '010-1234-5678',
  type: 'PENSION' as const,
  resources: [
    { id: 10, merchantId: 1, name: 'A동', description: '조용한 방', price: 100000, maxCapacity: 4 },
  ],
};

const review = {
  id: 1,
  reservationId: 5,
  merchantId: 1,
  userId: 99,
  content: '좋았어요',
  createdAt: '2024-05-01T09:00:00',
  updatedAt: '2024-05-01T09:00:00',
};

/** 서버 컴포넌트라 엘리먼트를 먼저 await 한 뒤 렌더한다. */
async function renderPage(id = '1') {
  return renderWithQuery(await MerchantPublicDetailPage({ params: Promise.resolve({ id }) }));
}

function resetAuth() {
  useAuthStore.setState({
    accessToken: null,
    refreshToken: null,
    user: null,
    role: null,
    isAuthenticated: false,
  });
}

beforeEach(() => {
  push.mockClear();
  notFound.mockClear();
  getMerchantOnServer.mockReset();
  getAvailableTimes.mockReset();
  createReservation.mockReset();
  getReviewsByMerchant.mockReset();
  getReviewsByMerchant.mockResolvedValue([]);
  getMyNotifications.mockReset();
  getMyNotifications.mockResolvedValue([]);
  resetAuth();
});

describe('MerchantPublicDetailPage', () => {
  it('업체 정보와 예약 대상을 보여준다', async () => {
    getMerchantOnServer.mockResolvedValue(merchant);

    await renderPage();

    expect(screen.getByText('한적한 펜션')).toBeInTheDocument();
    expect(screen.getByText('A동')).toBeInTheDocument();
  });

  it('없는 업체면 notFound로 보낸다', async () => {
    getMerchantOnServer.mockResolvedValue(null);

    await expect(renderPage('999')).rejects.toThrow('NEXT_NOT_FOUND');
    expect(notFound).toHaveBeenCalled();
  });

  it('숫자가 아닌 id는 백엔드를 호출하지 않고 notFound로 보낸다', async () => {
    await expect(renderPage('abc')).rejects.toThrow('NEXT_NOT_FOUND');
    expect(getMerchantOnServer).not.toHaveBeenCalled();
  });

  it('리뷰 목록을 보여준다', async () => {
    getMerchantOnServer.mockResolvedValue(merchant);
    getReviewsByMerchant.mockResolvedValue([review]);

    await renderPage();

    expect(await screen.findByText('좋았어요')).toBeInTheDocument();
    expect(screen.getByText('이용 후기 (1)')).toBeInTheDocument();
  });

  it('비로그인 상태에서 예약을 시도하면 로그인 페이지로 이동한다', async () => {
    getMerchantOnServer.mockResolvedValue(merchant);
    getAvailableTimes.mockResolvedValue([
      { id: 100, startTime: '2024-05-01T09:00:00', endTime: '2024-05-01T10:00:00', status: 'OPEN' },
    ]);

    await renderPage();
    await userEvent.click(screen.getByText('예약 가능 시간 보기'));

    const slot = await screen.findByText('09:00 ~ 10:00');
    await userEvent.click(slot);
    await userEvent.click(screen.getByText('예약하기'));

    expect(push).toHaveBeenCalledWith('/login?redirect=%2Fowners%2F1');
    expect(createReservation).not.toHaveBeenCalled();
  });

  it('로그인 상태에서 시간을 선택하고 예약하면 createReservation을 호출한다', async () => {
    useAuthStore.setState({
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
      user: { id: 1, name: '홍길동', email: 'hong@example.com', phone: '010-1234-5678', role: 'USER', createdAt: '2024-01-01T00:00:00' },
      role: 'USER',
      isAuthenticated: true,
    });
    getMerchantOnServer.mockResolvedValue(merchant);
    getAvailableTimes.mockResolvedValue([
      { id: 100, startTime: '2024-05-01T09:00:00', endTime: '2024-05-01T10:00:00', status: 'OPEN' },
    ]);
    createReservation.mockResolvedValue(undefined);

    await renderPage();
    await userEvent.click(screen.getByText('예약 가능 시간 보기'));

    const slot = await screen.findByText('09:00 ~ 10:00');
    await userEvent.click(slot);
    await userEvent.click(screen.getByText('예약하기'));

    await vi.waitFor(() =>
      expect(createReservation).toHaveBeenCalledWith({ resourceId: 10, availableTimeIds: [100], headCount: 1 })
    );
  });
});

describe('generateMetadata', () => {
  it('업체 이름과 설명으로 메타데이터를 만든다', async () => {
    getMerchantOnServer.mockResolvedValue(merchant);

    const metadata = await generateMetadata({ params: Promise.resolve({ id: '1' }) });

    expect(metadata.title).toBe('한적한 펜션');
    expect(metadata.description).toContain('펜션');
    expect(metadata.description).toContain('예약 가능 항목 1개');
    expect(metadata.alternates?.canonical).toBe('/owners/1');
    expect(metadata.openGraph?.title).toBe('한적한 펜션 | Bookit');
  });
});
