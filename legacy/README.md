<picture><source media="(prefers-color-scheme: dark)" srcset="../docs/cover-dark.webp" /><img src="../docs/cover-light.webp" width="100%" alt="Polioo: 입력만으로 만드는 포트폴리오 페이지. 폼 입력 → HTML 생성 → S3 배포 → 공개 링크" /></picture>

**폼에 내용을 입력하면 템플릿에 입혀 포트폴리오 HTML을 만들고, S3에 올려 바로 접속할 수 있는 주소를 주는 서비스입니다.**

> 2025.03 ~ 2025.06 · 4인 팀 · 백엔드 담당

정적 프론트엔드에서 입력을 받고, Node.js·Express 백엔드가 MongoDB에 사용자와 포트폴리오 정보를 저장하며 완성된 HTML을 AWS S3에 올립니다. 저는 백엔드를 맡아 API와 HTML 생성·배포 로직을 구현했습니다.

[서비스 사용해 보기](https://meek-medovik-7b99eb.netlify.app/) · [백엔드 (Render)](https://portfolio-backend-6op9.onrender.com)

## 주요 기능

- **포트폴리오 작성:** 이름, 한 줄 소개, 기술 스택, 프로젝트, 사이드 퀘스트, 연락처를 입력하고 템플릿을 고릅니다.
- **HTML 생성과 S3 배포:** 템플릿에 입력 내용을 넣어 정적 HTML을 만들고 S3 `portfolios/` 경로에 올립니다.
- **포트폴리오 관리:** 목록 조회, 미리보기, 편집(HTML 교체), 삭제를 할 수 있습니다.
- **계정 관리:** 회원가입, 로그인, 프로필(이름, 소개, 프로필 사진) 수정을 할 수 있습니다.

## 기술 스택

| 구분 | 사용 기술 |
| :--- | :--- |
| 프론트엔드 | HTML, CSS, JavaScript (Netlify 배포) |
| 백엔드 | Node.js 20, Express (Render 배포) |
| 데이터베이스 | MongoDB Atlas |
| 스토리지 | AWS S3 |

## 실행 방법

1. **환경 변수 설정:** `backend/.env.example`을 복사해 `.env`를 만들고 값을 채웁니다.

   ```bash
   cp backend/.env.example backend/.env
   ```

   | 변수 | 설명 |
   | :--- | :--- |
   | `PORT` | 서버 포트 (기본 3000) |
   | `MONGODB_URI` | MongoDB 연결 문자열 |
   | `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_BUCKET_NAME` | S3 업로드용 AWS 설정 |

2. **백엔드 실행**

   ```bash
   cd backend
   npm install
   npm start
   ```

3. **프론트엔드 열기:** `npx serve frontend`처럼 정적 서버로 열거나 HTML 파일을 바로 열면 됩니다. 접속 주소가 localhost면 `http://localhost:3000`을, 아니면 Render 백엔드를 API 주소로 사용합니다.

## 폴더 구조

```text
polioo/
├── frontend/
│   ├── index.html, login.html, signup.html     # 랜딩, 로그인, 회원가입
│   ├── create-portfolio.html, select-template.html, edit-portfolio.html
│   ├── mypage.html, edit-profile.html          # 발행 목록, 프로필 수정
│   ├── template1~3.html                        # 템플릿 샘플
│   └── static/                                 # css, js(API 연동, 로그인 상태 관리), images
└── backend/
    ├── server.js                               # Express 앱
    ├── server1.js                              # 실험·백업용 진입점
    ├── models/                                 # Portfolio, User 스키마
    ├── utils/htmlGenerator.js, utils/templates/ # 템플릿에 데이터를 넣어 HTML 생성
    ├── public/uploads/                         # 프로필 사진 업로드
    └── .env.example
```

## API

| 메서드 | 경로 | 하는 일 |
| :--- | :--- | :--- |
| `POST` | `/users/signup` | 회원가입 (아이디 중복 확인) |
| `POST` | `/users/login` | 로그인 |
| `PUT` | `/api/users/:username` | 프로필 수정 (이름, 소개, 프로필 사진) |
| `POST` | `/upload-profile` | 프로필 사진 업로드 후 `/uploads/<파일>` 경로 반환 |
| `POST` | `/api/portfolios` | 입력으로 HTML 생성 → S3 업로드 → MongoDB 기록 |
| `GET` | `/api/portfolios?user=<username>` | 사용자별 목록과 썸네일 |
| `GET` | `/api/portfolios/:filename` | S3에서 HTML 불러오기 |
| `PUT` | `/api/portfolios/:filename` | S3의 HTML 덮어쓰기 |
| `DELETE` | `/api/portfolios/:filename` | S3와 MongoDB에서 삭제 |

## 참고

- 백엔드는 MongoDB와 S3에 접근할 수 있는 네트워크 환경이 필요합니다.
- 지금은 비밀번호를 평문으로 비교하는 개발용 구현입니다. 실제로 운영하려면 bcrypt 같은 해싱과 HTTPS를 적용해야 합니다.
