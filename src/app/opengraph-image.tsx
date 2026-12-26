import { ImageResponse } from 'next/og';
import { OgCard, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og/card';

/** 업체 상세처럼 자체 OG 이미지가 없는 모든 경로(홈 포함)의 기본 링크 썸네일. */
export const alt = 'Bookit — 범용 예약 플랫폼';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return new ImageResponse(
    <OgCard eyebrow="범용 예약 플랫폼" title="원하는 시간에 바로 예약" footer="펜션 · 클래스 · 시설을 한 곳에서" />,
    size,
  );
}
