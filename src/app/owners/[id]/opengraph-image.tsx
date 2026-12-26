import { ImageResponse } from 'next/og';
import { getMerchantOnServer } from '@/lib/api/server';
import { MERCHANT_TYPE_LABELS } from '@/lib/constants/merchant';
import { OgCard, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og/card';

/* 업체 상세의 링크 공유 썸네일. 업체에 사진 필드가 없어(백엔드 의존) 업체명·유형으로 그린다.
 * 페이지 본문·generateMetadata와 같은 cache()된 fetch를 쓰지만 OG 이미지는 별도 라우트라,
 * 공유 카드를 긁어갈 때 백엔드 호출이 한 번 더 일어난다. */

export const alt = '업체 소개';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function OpenGraphImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const merchant = /^\d+$/.test(id) ? await getMerchantOnServer(Number(id)) : null;

  // 없는 업체는 페이지가 notFound()로 거르지만, 이미지 라우트는 따로 호출될 수 있어 기본 카드로 폴백한다.
  if (!merchant) {
    return new ImageResponse(
      <OgCard eyebrow="범용 예약 플랫폼" title="원하는 시간에 바로 예약" footer="펜션 · 클래스 · 시설을 한 곳에서" />,
      size,
    );
  }

  return new ImageResponse(
    <OgCard
      eyebrow={MERCHANT_TYPE_LABELS[merchant.type]}
      title={merchant.name}
      footer={`예약 가능 항목 ${merchant.resources.length}개`}
    />,
    size,
  );
}
