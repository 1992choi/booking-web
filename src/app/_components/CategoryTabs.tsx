import Image from 'next/image';
import Link from 'next/link';
import { CATEGORY_TABS, type CategoryFilter } from './categories';

/* 카테고리 필터는 URL(`?category=`)이 단일 출처다 — 서버가 그 값으로 첫 페이지를 받아오므로
 * 탭은 상태를 가진 버튼이 아니라 링크로 둔다(클라이언트 자바스크립트 없이도 동작한다).
 * 탭을 눌러도 스크롤 위치는 유지하고, 뒤로가기 기록은 남기지 않는다(replace). */
export function CategoryTabs({ selected }: { selected: CategoryFilter }) {
  return (
    <div className="sticky top-14 z-40 bg-white border-b border-gray-100 pt-[70px]">
      <div className="max-w-(--breakpoint-lg) mx-auto px-4">
        <div className="flex justify-center">
          {CATEGORY_TABS.map((tab) => {
            const active = selected === tab.value;
            return (
              <Link
                key={tab.value}
                href={tab.value === 'ALL' ? '/' : `/?category=${tab.value}`}
                replace
                scroll={false}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center gap-1 flex-1 max-w-[120px] pt-3 pb-2.5 border-b-2 transition-colors ${
                  active
                    ? 'border-blue-500 text-blue-500'
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                {/* 바로 옆 라벨이 같은 내용을 읽어 주므로 아이콘은 장식 이미지로 둔다 */}
                <Image
                  src={tab.img}
                  alt=""
                  width={52}
                  height={56}
                  className="w-13 h-14 object-contain"
                />
                <span className="text-xs font-medium">{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
