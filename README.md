<picture><source media="(prefers-color-scheme: dark)" srcset="docs/cover-dark.webp" /><img src="docs/cover-light.webp" width="100%" alt="Polioo v2: 입력만으로 만드는 포트폴리오 페이지. 편집기와 실시간 미리보기, 미니멀·볼드·에디토리얼 템플릿, 모바일 공개 페이지. 내용 입력 → 디자인 선택 → 발행" /></picture>

**칸을 채우는 동안 옆에서 포트폴리오 페이지가 완성되고, 발행하면 `/p/아이디` 주소 하나로 공유할 수 있는 서비스입니다.**

> v2 · 2026 · 개인 리빌드 &nbsp;|&nbsp; v1 · 2025.03 ~ 2025.06 · 4인 팀 · 백엔드 담당

v1은 팀 프로젝트로 만든 정적 HTML + Express + S3 구조였습니다. 입력 폼과 결과물이 따로 놀고, 수정할 때마다 HTML을 다시 만들어 올려야 하는 점이 아쉬워 Next.js 하나로 다시 만들었습니다. 포트폴리오를 HTML 파일이 아니라 데이터로 저장하고, 같은 템플릿 컴포넌트로 편집 미리보기와 공개 페이지를 함께 그립니다. v1 코드는 [`v1.0.0` 태그](https://github.com/HoGenny/polioo/tree/v1.0.0)에서 그대로 볼 수 있습니다.

## 주요 기능

- **실시간 미리보기 편집기:** 기본 정보, 기술, 프로젝트, 활동, 연락처를 입력하면 오른쪽 미리보기가 바로 바뀝니다. 데스크톱·모바일 폭을 바꿔 볼 수 있고, 작은 화면에서는 편집/미리보기 탭으로 나뉩니다.
- **로그인 없이 시작:** 가입 전에도 바로 작성할 수 있고, 내용은 브라우저에 자동 저장됩니다. 저장하려고 가입하면 작성하던 내용이 그대로 이어집니다.
- **템플릿 3종 + 강조색:** 미니멀, 볼드, 에디토리얼 템플릿과 강조색 6가지를 고를 수 있습니다. 템플릿은 컨테이너 쿼리로 만들어 편집기 미리보기와 실제 페이지에서 똑같이 반응합니다.
- **발행과 공유:** 발행하면 `/p/<아이디>` 공개 페이지가 생기고, 비공개로 돌리면 바로 닫힙니다. 공개 페이지는 인쇄용 스타일이 있어 PDF로도 저장할 수 있습니다.
- **대시보드:** 내 포트폴리오를 썸네일로 모아 보고 편집, 링크 복사, 삭제를 합니다.

## 기술 스택

| 구분 | 사용 기술 |
| :--- | :--- |
| 프레임워크 | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| 스타일 | Tailwind CSS 4 |
| 데이터베이스 | MongoDB Atlas, Mongoose |
| 인증 | bcrypt 비밀번호 해시, JWT(jose) httpOnly 쿠키 세션 |
| 검증 | zod (클라이언트·서버 같은 스키마 사용) |
| 테스트 | Vitest, mongodb-memory-server |
| 배포 | Vercel |

## 실행 방법

1. **환경 변수 설정:** `.env.example`을 복사해 `.env.local`을 만들고 값을 채웁니다.

   ```bash
   cp .env.example .env.local
   ```

   | 변수 | 설명 |
   | :--- | :--- |
   | `MONGODB_URI` | MongoDB 연결 문자열. 개발 중에는 비워 두면 메모리 저장소를 씁니다. |
   | `AUTH_SECRET` | 세션 서명 키 (32자 이상, 프로덕션 필수) |

2. **개발 서버 실행**

   ```bash
   npm install
   npm run dev
   ```

3. **테스트:** 서비스 로직을 메모리 저장소와 실제 MongoDB(mongodb-memory-server) 양쪽에서 같은 시나리오로 검사합니다.

   ```bash
   npm test
   ```

## 폴더 구조

```text
polioo/
├── src/
│   ├── app/
│   │   ├── page.tsx                 # 랜딩
│   │   ├── editor/                  # 편집기 (?id=로 기존 포트폴리오 열기, ?sample=1로 예시 채우기)
│   │   ├── dashboard/               # 내 포트폴리오 목록
│   │   ├── p/[slug]/                # 공개 페이지
│   │   ├── login/, signup/
│   │   └── api/                     # auth, portfolios 라우트 핸들러
│   ├── components/                  # 공용 UI, 헤더, 편집기
│   ├── templates/                   # 미니멀·볼드·에디토리얼 템플릿
│   └── lib/
│       ├── portfolio.ts             # 포트폴리오 스키마(zod)와 예시 데이터
│       ├── service.ts               # 회원가입·로그인·CRUD 로직 (Next 없이 테스트 가능)
│       ├── auth.ts, session.ts      # 비밀번호 해시, JWT 세션 쿠키
│       └── store/                   # 저장소 인터페이스와 Memory·Mongo 구현
└── tests/                           # Vitest
```

## API

모든 응답은 JSON이며, 포트폴리오 API는 로그인한 사용자 본인의 데이터만 다룹니다. 다른 사람의 포트폴리오 ID로 요청하면 404를 돌려줍니다.

| 메서드 | 경로 | 하는 일 |
| :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | 회원가입 후 세션 쿠키 발급 |
| `POST` | `/api/auth/login` | 로그인 |
| `POST` | `/api/auth/logout` | 로그아웃 |
| `GET` | `/api/auth/me` | 현재 사용자 |
| `GET` | `/api/portfolios` | 내 포트폴리오 목록 |
| `POST` | `/api/portfolios` | 새 포트폴리오 (주소는 아이디, 겹치면 `아이디-2`…) |
| `GET` | `/api/portfolios/:id` | 하나 불러오기 |
| `PUT` | `/api/portfolios/:id` | 수정, 발행/비공개 전환 |
| `DELETE` | `/api/portfolios/:id` | 삭제 |

## v1과 달라진 점

| | [v1](https://github.com/HoGenny/polioo/tree/v1.0.0) (2025, 팀) | v2 (2026, 개인) |
| :--- | :--- | :--- |
| 구조 | 정적 HTML + Express 서버 | Next.js 하나 |
| 결과물 | 템플릿으로 HTML을 만들어 S3에 업로드 | 데이터만 저장하고 요청 때 템플릿으로 렌더링 |
| 수정 | HTML을 다시 생성해 교체 | 저장하면 공개 페이지에 바로 반영 |
| 미리보기 | 템플릿 선택 후 별도 페이지 | 입력과 동시에 옆에서 갱신 |
| 비밀번호 | 평문 비교 | bcrypt 해시 |
| 테스트 | 없음 | 서비스 로직 단위 테스트 |
