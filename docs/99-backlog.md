# 99. Backlog

프론트엔드 구조 개선 및 기능 추가 후보 (백엔드 작업과 무관, 우선순위순).

## 기술스택 학습 겸 개선

- React Server Components 전환 — 공개 화면은 모두 완료(업체 상세 `/owners/[id]`, 홈 `/`). 남은 것은 로그인이 필요한 화면인데, 토큰이 Zustand/localStorage에 있어 서버에서 읽을 수 없으므로 **토큰을 httpOnly 쿠키로 옮기는 작업이 선행돼야 한다** — 현재 `proxy.ts`가 보는 `access-token` 쿠키는 localStorage를 복제한 것이라 자바스크립트로 읽고 쓴다
- Cache Components(`"use cache"`) 적용 검토 — Next 16 신규 캐싱 모델(`node_modules/next/dist/docs/01-app/02-guides/migrating-to-cache-components.md`). 홈이 `searchParams`를 읽는 동적 렌더(ƒ)가 되어 요청마다 백엔드를 호출하므로, 카테고리별 목록 첫 페이지를 캐시 대상으로 삼기 좋다
- Playwright E2E 테스트 도입 — 현재 테스트는 vitest + RTL 컴포넌트/통합 테스트뿐, 로그인→탐색→예약 흐름을 실제 브라우저로 검증하는 E2E 없음

## 미구현 기능

- 동적 SEO 메타데이터 — 완료. 남은 개선 여지는 아래 각 항목의 설명 참고:
  - 업체 상세(`/owners/[id]`)의 `generateMetadata`(제목·설명·canonical·Open Graph)
  - sitemap의 업체 상세 경로 포함 (`getAllMerchantsOnServer()` + `revalidate` 1시간, 백엔드 조회 실패 시 정적 경로 폴백)
  - 홈(`/`)의 메타데이터 (설명·canonical·Open Graph) — RSC 전환과 함께 정적 `metadata`로 추가
  - OG 이미지 (`opengraph-image` 파일 컨벤션 — 루트 기본 카드 + 업체별 카드, `src/lib/og/card.tsx` 공용 레이아웃). 업체에 사진 필드가 없어 텍스트로만 그리므로, 백엔드에 사진 필드가 생기면 이미지를 얹는 쪽으로 개선 여지가 있다
- 업체 상세의 404 HTTP 상태 — 루트 `loading.tsx`가 모든 페이지를 Suspense로 감싸 응답이 200으로 스트리밍되기 시작하므로, 없는 업체는 404 화면은 나오지만 상태 코드는 200(soft 404)이다. Next가 `noindex`를 자동으로 넣어 색인은 막히므로 SEO 문제는 없지만, 실제 404 상태가 필요하면 `proxy.ts`에서 존재 여부를 먼저 확인해야 한다

---

## 참고: 백엔드 의존적이라 이 목록에서 제외한 항목

아래는 코드/문서 조사 중 발견했지만 프론트엔드 단독으로는 처리할 수 없어(백엔드 API·스키마 변경 선행 필요) 이 백로그에는 올리지 않은 것들. 백엔드 쪽 백로그에서 다룰 사안:

- 업체(Merchant)에 주소·사진·설명 필드가 없어 홈/업체 상세 화면이 이니셜 아바타로만 표시됨
- 업체 검색/필터링 API 자체가 없음 (백엔드 `docs/99-backlog.md`에 Elasticsearch 검색이 이미 계획 항목으로 등록돼 있음)
- 업체 등록에 승인/심사 절차가 없어 MERCHANT 권한만 있으면 즉시 노출됨
- 알림에 채널별 수신 설정이 없음 (읽음 처리는 `PATCH /api/v1/notifications/{id}/read` 추가로 해결돼 프론트 연동 완료 — 이 항목에서 제외)
- 알림 전체 읽음 처리용 일괄 엔드포인트가 없음 — 현재 단건 `PATCH /notifications/{id}/read`만 있어 "모두 읽음"을 프론트에서 구현하려면 안읽은 개수만큼 반복 호출해야 함. 백엔드에 벌크 엔드포인트(예: `PATCH /notifications/read-all`) 추가 후 진행
- 리뷰에 사진 첨부 기능이 없음
- 리뷰에 별점(rating) 필드가 없어 텍스트만 저장됨 (`Review` 엔티티에 컬럼 추가 + 업체 평균 평점 집계 필요)
- 목록 API가 전부 페이지 번호 기반(`page`/`totalPages`) 페이지네이션이라 진짜 커서 기반 무한 스크롤이 아님 — 스크롤 도중 목록에 항목이 추가/삭제되면 뒤 페이지의 offset이 밀려 항목이 중복되거나 하나 누락될 수 있음. 최소 홈 화면 업체 목록 정도는 응답에 `nextCursor`(마지막 항목 id/정렬 키) 필드를 추가해 커서 기반으로 바꿔볼 만함 (프론트는 `useInfiniteQuery`의 `getNextPageParam`만 바꾸면 되므로 API 계약 변경이 끝나면 적용은 쉬움)