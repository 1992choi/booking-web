'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useInfiniteQuery } from '@tanstack/react-query';
import { EmptyText, ErrorText } from '@/components/ui/StatusMessage';
import { getMerchants } from '@/lib/api/merchants';
import { merchantTypeBadgeVariants, MERCHANT_TYPE_LABELS } from '@/lib/constants/merchant';
import { useInfiniteScroll } from '@/lib/hooks/useInfiniteScroll';
import type { MerchantSummary, MerchantType } from '@/lib/types/merchant';
import type { PageResponse } from '@/lib/types/common';
import { cn } from '@/lib/utils/cn';
import { toTypeParam, VISIBLE_TYPES, type CategoryFilter } from './categories';

interface MerchantGridProps {
  category: CategoryFilter;
  /** 서버에서 받아 온 첫 페이지 — 이어지는 페이지만 브라우저가 받아온다. */
  initialPage: PageResponse<MerchantSummary>;
}

/* 목록 자체는 서버가 그릴 수 있지만 이름 검색(입력 상태)과 무한 스크롤(IntersectionObserver)은
 * 브라우저에서만 가능하므로, 첫 페이지를 initialData로 넘겨받아 이어서 처리하는 client leaf로 둔다. */
export function MerchantGrid({ category, initialPage }: MerchantGridProps) {
  const [keyword, setKeyword] = useState('');

  const { data, isError, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['merchants', category],
    queryFn: ({ pageParam }) => getMerchants(toTypeParam(category), pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.page < lastPage.totalPages - 1 ? lastPage.page + 1 : undefined),
    initialData: { pages: [initialPage], pageParams: [0] },
    // 서버에서 막 받아온 첫 페이지를 마운트 직후 다시 조회하지 않도록 명시한다(Providers 기본값과 같은 1분).
    staleTime: 60 * 1000,
  });

  const sentinelRef = useInfiniteScroll({
    hasNextPage: !!hasNextPage,
    isFetchingNextPage,
    onLoadMore: fetchNextPage,
  });

  const merchants = data.pages.flatMap((p) => p.content);
  const byType = category === 'ALL' ? merchants.filter((m) => VISIBLE_TYPES.has(m.type as MerchantType)) : merchants;

  // 현재까지 로드된 페이지 범위 내에서만 이름으로 필터링 (전체 검색은 백엔드 미지원)
  const trimmedKeyword = keyword.trim();
  const filtered = trimmedKeyword
    ? byType.filter((m) => m.name.toLowerCase().includes(trimmedKeyword.toLowerCase()))
    : byType;

  return (
    <main className="max-w-(--breakpoint-lg) mx-auto px-4 py-6">
      <div className="relative mb-5">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="업체 이름 검색 (현재 불러온 목록 내)"
          aria-label="업체 이름 검색"
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyText className="py-16">
          {trimmedKeyword ? '검색 결과가 없습니다.' : '해당 유형의 업체가 없습니다.'}
        </EmptyText>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filtered.map((merchant) => (
            <Link
              key={merchant.id}
              href={`/owners/${merchant.id}`}
              className="group flex flex-col items-center justify-center aspect-square rounded-2xl border border-gray-200 bg-white hover:border-blue-400 hover:shadow-md transition-all"
            >
              <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
                <span className="text-lg font-semibold text-blue-500">{merchant.name[0]}</span>
              </div>
              <span className="text-sm font-medium text-gray-800 text-center px-4 leading-snug">
                {merchant.name}
              </span>
              <span className={cn(merchantTypeBadgeVariants({ type: merchant.type }), 'mt-3')}>
                {MERCHANT_TYPE_LABELS[merchant.type]}
              </span>
            </Link>
          ))}
        </div>
      )}

      {/* 첫 페이지는 서버에서 왔으므로, 여기 에러는 "다음 페이지 로드 실패"다 — 이미 보고 있는 목록은 유지한다. */}
      {isError && <ErrorText className="py-6">업체를 더 불러오지 못했습니다.</ErrorText>}

      {hasNextPage && (
        <div ref={sentinelRef} className="mt-5 h-10 flex items-center justify-center">
          {isFetchingNextPage && <span className="text-sm text-gray-400">불러오는 중...</span>}
        </div>
      )}
    </main>
  );
}
