# 02. 아키텍처 & 폴더 구조

## 전체 구성

```
[브라우저 — localhost:3333]
        ↓
  [Next.js Dev Server]
        ↓ (next.config.ts rewrites 로 프록시)
  ┌───────────────────────────────────────────────────┐
  │  api        :8080  (인증, 회원, 관리자-회원)       │
  │  reservation:8081  (예약, 업체, 리소스, 관리자-예약)│
  │  payment    :8082  (결제)                          │
  │  notification:8083 (알림)                          │
  │  review     :8084  (리뷰)                          │
  └───────────────────────────────────────────────────┘
```

로컬 개발 시 `next.config.ts`의 rewrites 설정으로 백엔드 5개 서비스에 프록시한다.
CORS 문제 없이 모두 `localhost:3333/api/v1/...`로 호출 가능.

---

## 폴더 구조

```
booking-web/
├── src/
│   ├── app/                          # Next.js App Router (폴더 = 라우트)
│   │   ├── layout.tsx                # 루트 레이아웃 (공통 Provider 포함)
│   │   ├── page.tsx                  # 홈 (/) — 서버 컴포넌트, 목록은 Suspense 경계 안에서 스트리밍
│   │   ├── _components/              # 홈 page.tsx에서 분리한 조각
│   │   │   ├── categories.ts         # 카테고리 탭 정의 + ?category= 파싱
│   │   │   ├── CategoryTabs.tsx      # 카테고리 탭 (서버 컴포넌트, 링크 기반)
│   │   │   ├── MerchantList.tsx      # 목록 첫 페이지 서버 조회 (Suspense 대상)
│   │   │   ├── MerchantGrid.tsx      # 이름 검색 + 무한 스크롤 ('use client')
│   │   │   └── MerchantGridSkeleton.tsx  # 목록 로딩 placeholder
│   │   ├── providers.tsx             # TanStack Query Provider + 알림 SSE 구독 + ChatWidget 마운트
│   │   ├── globals.css               # 전역 스타일 + Tailwind v4 @theme (다크 모드 미지원, 시스템 설정과 무관하게 라이트 모드 강제)
│   │   ├── loading.tsx               # 라우트 전환 중 공용 로딩 스켈레톤
│   │   ├── error.tsx                 # 라우트 세그먼트 에러 바운더리
│   │   ├── not-found.tsx             # 404 화면
│   │   ├── robots.ts                 # /robots.txt (MetadataRoute.Robots)
│   │   ├── sitemap.ts                # /sitemap.xml (MetadataRoute.Sitemap, 정적 공개 경로 + 업체 상세, 1시간마다 재생성)
│   │   ├── opengraph-image.tsx       # 링크 공유 기본 썸네일 (next/og ImageResponse로 생성, 1200×630)
│   │   ├── manifest.ts               # /manifest.webmanifest (PWA 메타데이터, icons는 pwa-icon 라우트 참조)
│   │   ├── icon.tsx                  # 브라우저 탭 파비콘 (next/og ImageResponse로 생성, 32×32)
│   │   ├── apple-icon.tsx            # iOS 홈 화면 아이콘 (next/og ImageResponse로 생성, 180×180)
│   │   ├── pwa-icon/[size]/route.tsx # PWA 홈 화면 아이콘 (192/512만 지원, manifest.ts의 icons가 참조)
│   │   │
│   │   ├── (auth)/                   # 인증 라우트 그룹 (헤더 없음)
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx        # /login
│   │   │   └── signup/page.tsx       # /signup
│   │   │
│   │   ├── owners/
│   │   │   └── [id]/
│   │   │       ├── page.tsx          # /owners/{id} (업체 상세 + 예약 + 리뷰) — 서버 컴포넌트 + generateMetadata
│   │   │       ├── opengraph-image.tsx       # 업체별 링크 공유 썸네일 (업체명·유형으로 생성)
│   │   │       └── _components/      # page.tsx에서 분리한 클라이언트 컴포넌트
│   │   │           ├── ResourceSection.tsx   # 예약 대상 목록 + 모달 개폐 상태 ('use client')
│   │   │           ├── ReviewSection.tsx     # 후기 목록 조회·수정·삭제 ('use client')
│   │   │           ├── AvailableTimesModal.tsx
│   │   │           ├── ResourceCard.tsx
│   │   │           └── ReviewCard.tsx
│   │   │
│   │   ├── my/                       # 일반 사용자 마이페이지 (로그인 필수)
│   │   │   ├── page.tsx              # /my (내 정보)
│   │   │   ├── reservations/
│   │   │   │   ├── page.tsx          # /my/reservations (내 예약 목록)
│   │   │   │   └── [id]/page.tsx     # /my/reservations/{id} (예약 상세 + 결제)
│   │   │   └── notifications/
│   │   │       └── page.tsx          # /my/notifications (내 알림)
│   │   │
│   │   ├── merchant/                 # 업체 운영자 (role=MERCHANT 이상)
│   │   │   ├── _components/
│   │   │   │   └── MerchantForm.tsx  # register·edit 페이지가 공유하는 업체 정보 폼
│   │   │   ├── register/page.tsx     # /merchant/register (업체 등록)
│   │   │   ├── dashboard/page.tsx    # /merchant/dashboard (내 업체 목록)
│   │   │   ├── calendar/
│   │   │   │   ├── page.tsx          # /merchant/calendar (예약 현황 캘린더)
│   │   │   │   └── _components/
│   │   │   │       ├── CalendarGrid.tsx
│   │   │   │       └── EntryCard.tsx
│   │   │   └── [id]/
│   │   │       ├── page.tsx          # /merchant/{id} (업체 상세 + 리소스·이용시간 관리)
│   │   │       ├── _components/      # page.tsx에서 분리한 모달/행 컴포넌트
│   │   │       │   ├── ResourceFormModal.tsx
│   │   │       │   ├── DeleteConfirmModal.tsx
│   │   │       │   ├── AvailableTimeFormModal.tsx
│   │   │       │   ├── AvailableTimeDeleteModal.tsx
│   │   │       │   ├── AvailableTimeManagerModal.tsx
│   │   │       │   ├── ResourceRow.tsx
│   │   │       │   └── helpers.ts
│   │   │       ├── edit/page.tsx     # /merchant/{id}/edit (업체 정보 수정)
│   │   │       ├── stats/page.tsx    # /merchant/{id}/stats (일별 매출 통계)
│   │   │       └── reservations/
│   │   │           └── page.tsx      # /merchant/{id}/reservations (업체별 예약 목록)
│   │   │
│   │   └── admin/                    # 관리자 (role=ADMIN)
│   │       └── users/
│   │           ├── page.tsx          # /admin/users (회원 목록/역할 필터)
│   │           └── [id]/
│   │               └── message/page.tsx # /admin/users/{id}/message (회원에게 메시지 발송)
│   │
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── ReservationSummary.tsx     # 예약 상태 배지·요약 행 (여러 페이지 공용)
│   │   ├── ChatWidget.tsx             # AI 어시스턴트 플로팅 위젯 (로그인 시에만 노출)
│   │   └── ui/
│   │       ├── BackButton.tsx
│   │       ├── Modal.tsx              # 오버레이 + 포커스 트랩/복원(useFocusTrap)을 갖춘 공용 모달 셸
│   │       ├── Row.tsx
│   │       ├── MonthNav.tsx           # 연/월 이동 네비게이션 UI
│   │       ├── Skeleton.tsx           # 로딩 스켈레톤 블록 (단일/반복 목록)
│   │       ├── StatusMessage.tsx      # 에러(ErrorText)/빈 상태(EmptyText) 공용 안내 텍스트
│   │       └── ToastContainer.tsx
│   │
│   ├── lib/
│   │   ├── api/                      # API 호출 함수 (서비스별 분리)
│   │   │   ├── axios.ts              # Axios 인스턴스 + JWT 인터셉터 + 에러 코드→메시지 변환 (브라우저 전용)
│   │   │   ├── server.ts             # 서버 컴포넌트·generateMetadata용 fetch (백엔드 주소 직접 호출, 공개 데이터만)
│   │   │   ├── auth.ts               # 회원가입, 로그인, 내 정보 조회, 회원 목록(ADMIN)
│   │   │   ├── merchants.ts          # 업체 CRUD, 일별 매출 통계
│   │   │   ├── resources.ts          # 예약 대상 CRUD, 가능시간 CRUD
│   │   │   ├── reservations.ts       # 예약 생성, 내 예약 조회/취소
│   │   │   ├── merchantReservations.ts # 업체별 예약 조회
│   │   │   ├── adminReservations.ts  # 관리자 캘린더 조회, 확정/취소
│   │   │   ├── payments.ts           # 결제 조회, 환불
│   │   │   ├── notifications.ts      # 알림 조회, 읽음 처리, 회원에게 메시지 발송(ADMIN)
│   │   │   ├── reviews.ts            # 리뷰 조회/작성/수정/삭제
│   │   │   └── assistant.ts          # AI 어시스턴트 챗봇 질의 (내부적으로 api 서비스로 라우팅)
│   │   │
│   │   ├── store/
│   │   │   ├── auth.ts                # Zustand: accessToken, user 정보
│   │   │   └── toast.ts               # Zustand: 전역 토스트 알림
│   │   │
│   │   ├── constants/                 # 라벨·색상(variant) 등 화면 상수
│   │   │   ├── merchant.ts            # 업체 유형 라벨 + 뱃지 색상 cva(merchantTypeBadgeVariants)
│   │   │   ├── reservation.ts         # 예약 상태 라벨 + 뱃지 색상 cva(reservationStatusBadgeVariants)
│   │   │   ├── payment.ts             # 결제 상태 라벨 + 뱃지 색상 cva(paymentStatusBadgeVariants)
│   │   │   ├── notification.ts        # 알림 타입 라벨
│   │   │   ├── user.ts                # 역할 라벨 + 뱃지 색상 cva(roleBadgeVariants)
│   │   │   └── site.ts                # SITE_URL (robots.txt/sitemap.xml용 배포 주소) + BRAND_COLOR (앱 아이콘·OG 이미지용)
│   │   │
│   │   ├── og/
│   │   │   └── card.tsx               # OG 이미지 공통 카드 레이아웃 (next/og satori용, 제목 길이에 따라 글자 크기 조정)
│   │   │
│   │   ├── validation/                # React Hook Form용 zod 스키마
│   │   │   ├── common.ts              # 공용 필드 스키마 (전화번호 등)
│   │   │   ├── auth.ts
│   │   │   └── merchant.ts
│   │   │
│   │   ├── hooks/
│   │   │   ├── useDocumentTitle.ts    # 라우트별 <title> 설정
│   │   │   ├── useEscapeKey.ts        # ESC 키로 모달 닫기
│   │   │   ├── useFocusTrap.ts        # 모달/패널 포커스 트랩 + 포커스 복원
│   │   │   ├── useMonthNavigation.ts  # 연/월 상태 + 이전/다음 달 이동, URL `year`/`month` 쿼리와 동기화
│   │   │   ├── useQueryParamState.ts  # 탭/필터 상태를 URL 쿼리 파라미터와 동기화하는 범용 훅
│   │   │   ├── useInfiniteScroll.ts   # IntersectionObserver로 목록 하단 sentinel 감지 → 다음 페이지 자동 로드
│   │   │   └── useNotificationStream.ts # SSE 알림 구독 (캐시 갱신 + 토스트)
│   │   │
│   │   ├── utils/
│   │   │   ├── cn.ts                 # clsx + tailwind-merge 기반 className 병합 유틸
│   │   │   ├── format.ts             # 날짜/가격 포맷 헬퍼
│   │   │   └── calendar.ts           # 월 이동/캘린더 그리드 계산
│   │   │
│   │   ├── test-utils/
│   │   │   ├── renderWithQuery.tsx    # QueryClientProvider로 감싼 테스트 렌더 헬퍼
│   │   │   └── mockIntersectionObserver.ts # jsdom에 없는 IntersectionObserver 스텁 (무한 스크롤 테스트용)
│   │   │
│   │   ├── test/
│   │   │   └── fixtures.ts            # 테스트 공용 목 데이터
│   │   │
│   │   └── types/                    # 백엔드 DTO 기반 TypeScript 타입
│   │       ├── auth.ts
│   │       ├── merchant.ts
│   │       ├── reservation.ts
│   │       ├── payment.ts
│   │       ├── notification.ts
│   │       ├── admin.ts
│   │       ├── review.ts
│   │       ├── common.ts
│   │       └── assistant.ts
│   │
│   └── proxy.ts                       # 라우트 보호 (미인증 → /login 리디렉션, exp 만료 검증)
│
├── .github/workflows/ci.yml           # CI (push/PR 시 lint → test → build)
├── docs/                              # 프론트엔드 문서
├── public/                            # 정적 파일
├── next.config.ts                     # Next.js 설정 (백엔드 프록시 포함)
├── postcss.config.mjs                 # @tailwindcss/postcss (Tailwind v4)
├── tsconfig.json
└── package.json
```

---

## 라우트 보호 전략

`proxy.ts`(서버에서 실행)는 `localStorage`에 접근할 수 없으므로, `access-token` **쿠키**(평문 JWT, `auth.ts` 스토어가 로그인/토큰 갱신 시마다 동기화)에서 토큰 유무·만료(`exp`)·role을 확인한다.

```
/login, /signup          → 누구나 접근 가능
/owners/{id}             → 누구나 접근 가능
/my/**                   → 로그인 필수
/merchant/**             → role=MERCHANT 또는 ADMIN 필수
/admin/**                → role=ADMIN 필수
```

미인증 접근(토큰 없음·만료·손상) 시 `/login?redirect={pathname}`으로 리디렉션.
role 불충족 시 `/`로 리디렉션.

---

## 서버/클라이언트 컴포넌트 경계

인증 토큰이 Zustand(localStorage)에 있어 서버에서 읽을 수 없으므로, **로그인이 필요한 화면은 전부 클라이언트 컴포넌트**다.
공개 화면만 서버 컴포넌트로 렌더해 초기 HTML에 데이터를 담고 `generateMetadata`를 쓴다.

| 화면 | 렌더링 | 비고 |
|------|--------|------|
| `/` 홈 | 서버 컴포넌트 | 업체 목록 첫 페이지를 서버에서 받아 HTML에 포함, 카테고리 필터는 `?category=` 쿼리가 단일 출처 |
| `/owners/{id}` 업체 상세 | 서버 컴포넌트 | 업체 정보·예약 대상 목록을 서버에서 받아 HTML에 포함, `generateMetadata`로 동적 메타데이터 생성 |
| 그 외 전체 | 클라이언트 컴포넌트 | 인증 토큰·TanStack Query 캐시에 의존 |

서버 컴포넌트에서의 데이터 조회는 `src/lib/api/server.ts`를 쓴다 — 브라우저용 axios 인스턴스는 baseURL이
`/api/v1` 상대경로라 `next.config.ts`의 rewrites 프록시에 의존하고, 서버에서는 상대경로를 풀 수 없기 때문이다.
`generateMetadata`와 페이지 본문이 같은 데이터를 쓰므로 React `cache()`로 감싸 요청당 백엔드 호출은 한 번만 일어난다.

인터랙션은 client leaf로 분리한다 (`ResourceSection`은 모달 개폐 상태만, `ReviewSection`은 로그인 사용자 기준의
내 후기 판별과 수정·삭제를 담당). 모달·후기처럼 로그인 상태에 따라 달라지는 부분은 서버에서 렌더하지 않는다.

**홈의 경계**: 카테고리 탭은 상태를 가진 버튼이 아니라 `?category=`를 바꾸는 링크(서버 컴포넌트)다 — URL이 단일
출처이므로 서버가 그 값으로 첫 페이지를 받아온다. 이름 검색(입력 상태)과 무한 스크롤(IntersectionObserver)만
client leaf(`MerchantGrid`)가 맡고, 서버에서 받은 첫 페이지는 `useInfiniteQuery`의 `initialData`로 넘겨 마운트
직후 같은 요청을 반복하지 않는다(`staleTime` 1분).

목록 조회(`MerchantList`)만 `<Suspense>`로 감싼다. 백엔드를 기다리는 동안 헤더·탭이 담긴 HTML이 먼저
스트리밍되고 목록 자리에는 스켈레톤이 보인다 — 루트 `loading.tsx`(다른 화면용 스켈레톤)가 홈 전체를 덮지 않는다.
탭을 바꾸면 `Suspense`의 `key`가 바뀌어 스켈레톤부터 다시 보여 준다.

**404 상태 코드 주의**: 루트 `loading.tsx`가 모든 페이지를 Suspense로 감싸므로 응답은 200으로 스트리밍이 시작된다.
없는 업체에 `notFound()`를 호출하면 404 화면은 정상적으로 나오지만 HTTP 상태는 200이다(soft 404).
Next가 `<meta name="robots" content="noindex">`를 자동으로 넣어 색인은 막힌다. 실제 404 상태 코드가 필요해지면
`proxy.ts`에서 존재 여부를 먼저 확인해야 한다.

---

## 상태 관리 전략

| 상태 종류 | 도구 | 설명 |
|----------|------|------|
| 서버 데이터 (API 응답) | TanStack Query | 자동 캐싱, 로딩/에러 상태, 백그라운드 리페치 |
| 인증 상태 (토큰, 유저 정보) | Zustand | 페이지 간 공유, localStorage 동기화 |
| 폼 상태 | React Hook Form | 로컬 컴포넌트 내부 |
| UI 상태 (모달 열림 등) | React useState | 로컬 컴포넌트 내부 |
| 탭/필터/월 선택 상태 | `useQueryParamState`, `useMonthNavigation` (next/navigation) | URL 쿼리 파라미터로 동기화 — 새로고침·뒤로가기에도 유지 |