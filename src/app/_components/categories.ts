import type { MerchantType } from '@/lib/types/merchant';

/** 홈 카테고리 탭 값 — 'ALL'은 타입 필터 없이 전체를 보여준다. */
export type CategoryFilter = MerchantType | 'ALL';

interface CategoryTab {
  value: CategoryFilter;
  label: string;
  img: string;
}

export const CATEGORY_TABS: CategoryTab[] = [
  { value: 'ALL',      label: '전체',   img: '/icons/all.jpeg' },
  { value: 'PENSION',  label: '펜션',   img: '/icons/pension.jpeg' },
  { value: 'CLASS',    label: '클래스', img: '/icons/class.webp' },
  { value: 'FACILITY', label: '시설',   img: '/icons/facility.jpeg' },
];

const TAB_VALUES = new Set<string>(CATEGORY_TABS.map((tab) => tab.value));

/** `?category=` 쿼리값을 탭 값으로 해석한다. 모르는 값(직접 입력·오래된 링크)은 전체로 떨어뜨린다. */
export function parseCategory(raw: string | undefined): CategoryFilter {
  return raw !== undefined && TAB_VALUES.has(raw) ? (raw as CategoryFilter) : 'ALL';
}

/** 탭 값 → 백엔드 type 파라미터 (전체는 필터 없음) */
export function toTypeParam(category: CategoryFilter): MerchantType | undefined {
  return category === 'ALL' ? undefined : category;
}

/** ALL 탭은 서버가 타입 필터 없이 반환하므로, 탭에 없는 유형이 추가될 경우를 대비해 화면에서 한 번 더 걸러낸다. */
export const VISIBLE_TYPES = new Set<MerchantType>(['PENSION', 'CLASS', 'FACILITY']);
