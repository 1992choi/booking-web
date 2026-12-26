import { getMerchantsFirstPageOnServer } from '@/lib/api/server';
import { toTypeParam, type CategoryFilter } from './categories';
import { MerchantGrid } from './MerchantGrid';

/* 목록 첫 페이지를 서버에서 받아 client leaf에 넘긴다. page.tsx가 이 컴포넌트만 Suspense로
 * 감싸므로, 백엔드를 기다리는 동안에도 헤더·카테고리 탭은 바로 보인다.
 * 조회 실패는 throw해서 error.tsx 경계로 보낸다 — 업체 상세와 같은 방식. */
export async function MerchantList({ category }: { category: CategoryFilter }) {
  const firstPage = await getMerchantsFirstPageOnServer(toTypeParam(category));

  return <MerchantGrid category={category} initialPage={firstPage} />;
}
