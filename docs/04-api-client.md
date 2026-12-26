# 04. API 클라이언트

## 백엔드 연결 구조

로컬 개발 시 `next.config.ts`의 rewrites로 모든 API 요청을 `localhost:3333/api/v1/...`로 통일.
CORS 문제 없이 백엔드 5개 서비스로 자동 프록시된다.
각 서비스 주소는 `API_SERVICE_URL`/`RESERVATION_SERVICE_URL`/`PAYMENT_SERVICE_URL`/`NOTIFICATION_SERVICE_URL`/`REVIEW_SERVICE_URL` 환경변수로 오버라이드할 수 있으며, 미설정 시 아래 로컬 기본값을 사용한다 (`.env.example` 참고).

| 요청 경로 | 프록시 대상 |
|----------|-----------|
| `/api/v1/merchants/**` | `localhost:8081` (reservation) |
| `/api/v1/resources/**` | `localhost:8081` (reservation) |
| `/api/v1/available-times/**` | `localhost:8081` (reservation) |
| `/api/v1/admin/users`, `/api/v1/admin/users/**` | `localhost:8080` (api) |
| `/api/v1/admin/**` (나머지, 예: reservations) | `localhost:8081` (reservation) |
| `/api/v1/reservations/**` | `localhost:8081` (reservation) |
| `/api/v1/payments/**` | `localhost:8082` (payment) |
| `/api/v1/notifications/**` | `localhost:8083` (notification) |
| `/api/v1/reviews/**` | `localhost:8084` (review) |
| `/api/v1/**` (나머지, 예: auth, users, assistant) | `localhost:8080` (api) |

라우팅 우선순위는 `next.config.ts`에 정의된 rewrites 순서를 따른다 (더 구체적인 규칙이 먼저 매칭).

---

## Axios 인스턴스 (`src/lib/api/axios.ts`)

- baseURL: `/api/v1`
- 요청 인터셉터: Zustand 스토어에서 `accessToken`을 읽어 `Authorization: Bearer {token}` 헤더 자동 주입
- 응답 인터셉터 (401): `refreshToken`으로 토큰 갱신 후 실패한 요청 재시도. 갱신 중 추가 요청은 큐에서 대기. refresh 자체가 401이거나 refreshToken이 없으면 로그아웃 후 `/login` 리디렉션
- 에러 변환 (`getErrorMessage()`): 백엔드 `problem+json` 응답의 `code` 필드를 매핑 테이블로 한국어 메시지 변환. 매핑에 없는 `code`는 `detail` 필드 그대로 노출, `code`/`detail` 둘 다 없거나 axios 에러가 아니면 "알 수 없는 오류가 발생했습니다." 기본 메시지로 폴백

---

## 서버 컴포넌트용 fetch (`src/lib/api/server.ts`)

위 Axios 인스턴스는 baseURL이 `/api/v1` 상대경로라 **브라우저에서만** 동작한다 (rewrites 프록시 의존).
서버 컴포넌트와 `generateMetadata`는 상대경로를 풀 수 없으므로, rewrites와 같은 환경변수를 써서 백엔드 주소를
직접 호출하는 `fetch` 래퍼를 따로 둔다.

- 404 응답은 `null`로 돌려주고(호출 측에서 `notFound()` 처리), 그 밖의 실패는 throw (`error.tsx` 경계로 전달)
- 타임아웃 10초 — 브라우저 axios 인스턴스와 동일
- `generateMetadata`와 페이지 본문이 같은 데이터를 쓰므로 React `cache()`로 감싸 요청당 한 번만 호출
- 인증이 필요한 엔드포인트는 두지 않는다 — 토큰이 Zustand/localStorage에 있어 서버에서 읽을 수 없다

```
getMerchantOnServer(id: number) → MerchantDetail | null   // GET /api/v1/merchants/{id}
getMerchantsFirstPageOnServer(type?) → PageResponse<MerchantSummary>  // GET /api/v1/merchants — 홈의 첫 페이지(이후 페이지는 브라우저 무한 스크롤)
getAllMerchantsOnServer() → MerchantSummary[]              // GET /api/v1/merchants — 페이지를 끝까지 따라가며 합침 (sitemap용, 최대 20페이지×100건)
```

---

## API 함수 목록

### auth.ts
```
getUsers(params?: { role?: Role }) → UserResponse[]  // ADMIN only
getMe() → UserResponse
updateMe(body: UserUpdateRequest) → UserResponse
deleteMe() → void
signup(data: SignupRequest) → void
login(data: LoginRequest) → { token: TokenResponse; user: UserResponse }
logout() → void
refresh(refreshToken: string) → RefreshResponse
```

### merchants.ts
```
getMerchants(type?, page?, size?) → PageResponse<MerchantSummary>  // 업체 목록 (공개, 페이징 + 타입 필터)
getMyMerchants() → MerchantResponse[]                        // MERCHANT
createMerchant(params: MerchantRequest) → MerchantResponse
getMerchant(id) → MerchantDetail
updateMerchant(id, params: MerchantRequest) → MerchantResponse
getMerchantDailyStats(id, year, month) → DailyMerchantStats[]
```

### resources.ts
```
createResource(merchantId, params: ResourceRequest) → Resource
updateResource(resourceId, params: ResourceRequest) → Resource
deleteResource(resourceId) → void
getAvailableTimes(resourceId, date) → AvailableTime[]
createAvailableTime(resourceId, startTime, endTime) → AvailableTime
updateAvailableTime(id, startTime, endTime) → AvailableTime
deleteAvailableTime(id) → void
```

### reservations.ts
```
createReservation(params: CreateReservationRequest) → void
getReservation(id) → Reservation
cancelReservation(id) → void
getMyReservations(status?, page?, size?) → PageResponse<Reservation>
```

### merchantReservations.ts
```
getMerchantReservations(merchantId, status?, page?, size?) → PageResponse<MerchantReservation>
```

### adminReservations.ts
```
getAdminCalendar(year, month) → AdminCalendarData
confirmReservation(reservationId) → void
cancelReservation(reservationId) → void
```

### payments.ts
```
getPayment(reservationId) → Payment
refund(reservationId) → void
```

### notifications.ts
```
getMyNotifications() → Notification[]
markNotificationRead(notificationId) → void  // PATCH /notifications/{id}/read
sendNotificationToUser(userId, message) → void  // ADMIN only
getNotificationStreamUrl(token) → string  // EventSource로 구독할 SSE URL (JWT를 쿼리로 전달)
```

### reviews.ts
```
getReviewsByMerchant(merchantId) → Review[]
createReview(body: ReviewCreateRequest) → Review
updateReview(reviewId, body: ReviewUpdateRequest) → Review
deleteReview(reviewId) → void
```

### assistant.ts
```
sendChatMessage(request: ChatRequest) → ChatResponse  // POST /assistant/chat (timeout 60s, 대화 history 포함)
```

---

## 인증 상태 (`src/lib/store/auth.ts`)

Zustand + `persist` 미들웨어로 `localStorage` 동기화. 페이지 로드 시 `localStorage → cookie` 동기화도 수행.

| 상태 | 설명 |
|------|------|
| `accessToken` | API 요청에 사용하는 JWT |
| `refreshToken` | 토큰 갱신에 사용 |
| `user` | `UserResponse` (name, email, phone, role 등) |
| `role` | `user.role`의 단축 참조 |
| `isAuthenticated` | 인증 여부 |

| 액션 | 설명 |
|------|------|
| `setAuth(accessToken, refreshToken, user)` | 로그인 완료 시 전체 상태 설정 + cookie 저장 |
| `setAccessToken(accessToken)` | 토큰 갱신 시 accessToken만 교체 |
| `updateUser(user)` | 내 정보 수정 후 스토어 동기화 |
| `clearAuth()` | 로그아웃/탈퇴 시 전체 초기화 + cookie 삭제 |

---

## 응답 타입 (백엔드 DTO 기반)

백엔드 DTO와 1:1 매핑. `src/lib/types/` 에 정의.

### 날짜/시간 처리 (`src/lib/utils/format.ts`)

백엔드의 `LocalDateTime` 필드(예: `"2024-01-15T10:30:00"`)는 타임존 정보 없이 직렬화되지만, 모든 백엔드 서비스가 `Asia/Seoul`로 동작하므로 값 자체가 이미 한국 시간이다.
`formatTime`/`formatDate`/`formatDateTime`은 이 문자열에 `+09:00` 오프셋을 붙여 파싱한 뒤 `timeZone: 'Asia/Seoul'`로 렌더링한다 — 브라우저의 로컬 타임존과 무관하게 항상 한국 시간으로 표시된다 (예약 시간은 업체의 KST 영업시간에 고정되므로).
새 화면에서 백엔드 날짜/시간 문자열을 직접 `new Date()`로 파싱하면 해외 타임존 브라우저에서 시간이 틀어지므로, 반드시 이 유틸을 거쳐야 한다.

### 예약 상태
```
PENDING   → 결제 대기 중
CONFIRMED → 예약 확정
CANCELLED → 취소됨
```

### 결제 상태
```
PENDING   → 결제 처리 중
COMPLETED → 결제 완료
FAILED    → 결제 실패
REFUNDED  → 환불 완료
```

### 업체 타입
```
PENSION  → 펜션
CLASS    → 수업
FACILITY → 시설
```

### 알림 타입
```
CONFIRMED     → 예약 확정
CANCELLED     → 예약 취소
ADMIN_MESSAGE → 관리자 메시지
REMINDER      → 예약 리마인더
```