import { Suspense } from 'react';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import { CategoryTabs } from './_components/CategoryTabs';
import { MerchantGridSkeleton } from './_components/MerchantGridSkeleton';
import { MerchantList } from './_components/MerchantList';
import { parseCategory } from './_components/categories';

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

const DESCRIPTION = '펜션·클래스·시설을 한 곳에서. Bookit에서 원하는 시간에 바로 예약하세요.';

export const metadata: Metadata = {
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Bookit',
    description: DESCRIPTION,
    url: '/',
    type: 'website',
  },
};

/* 공개 화면이라 목록을 서버에서 받아 HTML에 담는다. 카테고리 필터는 `?category=`가 단일 출처이고
 * (탭은 링크), 이름 검색·무한 스크롤만 client leaf(MerchantGrid)가 맡는다.
 *
 * 목록만 Suspense로 감싸 백엔드를 기다리는 동안에도 헤더·탭이 먼저 그려지게 한다. 탭을 바꾸면
 * key가 바뀌어 스켈레톤부터 다시 보여 준다 — 루트 loading.tsx(다른 화면용 스켈레톤)가 전체 화면을
 * 덮는 대신, 바뀌는 영역만 로딩 상태가 된다. */
export default async function HomePage({ searchParams }: PageProps) {
  const category = parseCategory((await searchParams).category);

  return (
    <>
      <Header />
      <CategoryTabs selected={category} />
      <Suspense key={category} fallback={<MerchantGridSkeleton />}>
        <MerchantList category={category} />
      </Suspense>
    </>
  );
}
