'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { SkeletonList } from '@/components/ui/Skeleton';
import { EmptyText } from '@/components/ui/StatusMessage';
import { getReviewsByMerchant } from '@/lib/api/reviews';
import { useAuthStore } from '@/lib/store/auth';
import type { Review } from '@/lib/types/review';
import { ReviewCard } from './ReviewCard';

/** 후기 목록. 내 후기 여부(`isMine`)가 localStorage의 로그인 상태에 달려 있고 수정·삭제까지
 *  처리하므로 서버가 아니라 클라이언트에서 받아온다. */
export function ReviewSection({ merchantId }: { merchantId: number }) {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const queryKey = ['reviews', merchantId];
  const { data: reviews = [], isLoading } = useQuery({
    queryKey,
    queryFn: () => getReviewsByMerchant(merchantId).catch(() => [] as Review[]),
  });

  return (
    <div>
      <h2 className="text-base font-bold text-gray-900 mb-3">
        이용 후기{reviews.length > 0 && ` (${reviews.length})`}
      </h2>

      {isLoading && (
        <SkeletonList count={2} itemClassName="h-20 rounded-2xl" className="space-y-2" />
      )}

      {!isLoading && reviews.length === 0 && (
        <EmptyText className="py-8">아직 작성된 후기가 없습니다.</EmptyText>
      )}

      {!isLoading && reviews.length > 0 && (
        <div className="space-y-3">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              isMine={!!user && user.id === review.userId}
              onUpdated={(updated) =>
                queryClient.setQueryData(queryKey, (prev: Review[] | undefined) =>
                  prev?.map((r) => (r.id === updated.id ? updated : r))
                )
              }
              onDeleted={(reviewId) =>
                queryClient.setQueryData(queryKey, (prev: Review[] | undefined) =>
                  prev?.filter((r) => r.id !== reviewId)
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
