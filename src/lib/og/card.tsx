import { BRAND_COLOR } from '@/lib/constants/site';

/* 링크 공유 썸네일(OG 이미지)의 공통 레이아웃.
 *
 * next/og(satori)는 브라우저 CSS 전체가 아니라 flex 기반의 일부만 지원하므로, 모든 요소에
 * display를 명시하고 단축 속성 대신 개별 속성을 쓴다.
 *
 * 한글 글리프는 next/og가 렌더 시점에 Google Fonts(Noto Sans KR)를 받아 처리한다 — 즉 이미지
 * 생성 시 fonts.googleapis.com으로 나가는 요청이 필요하다. 막혀 있으면 한글이 깨져 보인다. */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = 'image/png';

/** 긴 업체명이 카드를 넘치지 않도록 길이에 따라 제목 글자 크기를 줄이고, 그래도 긴 이름은 자른다. */
const TITLE_MAX_LENGTH = 60;

function titleFontSize(title: string): number {
  if (title.length <= 14) return 84;
  if (title.length <= 30) return 64;
  return 52;
}

interface OgCardProps {
  /** 제목 위 알약 배지 (업체 유형 등) */
  eyebrow: string;
  title: string;
  /** 하단 보조 문구 */
  footer: string;
}

export function OgCard({ eyebrow, title, footer }: OgCardProps) {
  const clamped = title.length > TITLE_MAX_LENGTH ? `${title.slice(0, TITLE_MAX_LENGTH - 1)}…` : title;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'white',
        padding: 80,
        fontFamily: 'Arial, Helvetica, sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: BRAND_COLOR,
            color: 'white',
            fontSize: 40,
            fontWeight: 700,
          }}
        >
          B
        </div>
        <span style={{ fontSize: 36, fontWeight: 700, color: '#111827' }}>Bookit</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <span
          style={{
            display: 'flex',
            fontSize: 32,
            fontWeight: 600,
            color: BRAND_COLOR,
            background: '#eff6ff',
            padding: '10px 28px',
            borderRadius: 999,
            alignSelf: 'flex-start',
          }}
        >
          {eyebrow}
        </span>
        <span
          style={{ fontSize: titleFontSize(clamped), fontWeight: 700, color: '#111827', lineHeight: 1.1 }}
        >
          {clamped}
        </span>
      </div>

      <span style={{ fontSize: 32, color: '#9ca3af' }}>{footer}</span>
    </div>
  );
}
