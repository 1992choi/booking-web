import { SkeletonList } from '@/components/ui/Skeleton';

/** MerchantGrid와 같은 자리를 차지하는 로딩 placeholder — 목록을 기다리는 동안 레이아웃이 튀지 않게 한다. */
export function MerchantGridSkeleton() {
  return (
    <main className="max-w-(--breakpoint-lg) mx-auto px-4 py-6">
      <div className="relative mb-5">
        <input
          type="text"
          disabled
          placeholder="업체 이름 검색 (현재 불러온 목록 내)"
          aria-label="업체 이름 검색"
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50"
        />
      </div>

      <SkeletonList
        count={8}
        itemClassName="aspect-square rounded-2xl"
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
      />
    </main>
  );
}
