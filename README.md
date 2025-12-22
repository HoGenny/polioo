# Polioo

![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![AWS S3](https://img.shields.io/badge/AWS_S3-Storage-FF9900?style=flat-square&logo=amazonaws&logoColor=white)

> 포트폴리오를 **만들고, 템플릿을 입히고, S3에 발행**하는 풀스택 사이드 프로젝트입니다.  
> 정적 프론트엔드로 사용자 경험을 제공하고, Node/Express 백엔드가 MongoDB와 AWS S3로 데이터를 저장·배포합니다.

🔗 **Backend Demo (Render):** [https://portfolio-backend-6op9.onrender.com](https://portfolio-backend-6op9.onrender.com)

---

## ✨ 무엇을 할 수 있나요?

- 템플릿 기반 포트폴리오 작성: 이름·한줄소개·기술스택·프로젝트·사이드퀘스트·연락처 입력 후 템플릿 선택
- 자동 HTML 생성 및 S3 업로드: 템플릿 HTML에 데이터를 주입해 정적 파일을 만들고 S3 `portfolios/` 경로에 배포
- 포트폴리오 관리: 목록 조회, 미리보기, 편집(HTML 교체), 삭제
- 계정 관리: 회원가입/로그인, 프로필(이름·bio·프로필 사진) 수정
- 클라이언트: 반응형 메인 페이지, 로그인/회원가입, 마이페이지(발행 목록, 삭제·편집 버튼), 템플릿 미리보기 화면

---

## 📂 폴더 구조 한눈에

- `frontend/`
  - 루트 HTML: `index.html`(랜딩), `login.html`/`signup.html`, `create-portfolio.html`, `select-template.html`, `edit-portfolio.html`, `mypage.html`, `edit-profile.html`
  - 정적 자원: `static/css`, `static/js`(API 연동, 로컬 스토리지 기반 로그인 상태 관리), `static/images`
  - 템플릿 샘플: `template1.html`, `template2.html`, `template3.html`
- `backend/`
  - `server.js`: 메인 Express 앱 (CORS, JSON, `/api/portfolios` CRUD, `/users` 인증, `/upload-profile` 이미지 업로드)
  - `models/Portfolio.js`, `models/User.js`: MongoDB 스키마
  - `utils/htmlGenerator.js` + `utils/templates/`: 입력 데이터를 템플릿에 주입하여 HTML 생성
  - `public/uploads`: 프로필 업로드 파일 저장(실사용 시 gitignore 대상)
  - `server1.js`: 실험/백업용 엔트리
  - `.env.example`: 필요한 환경변수 목록

---

## 🚀 실행 방법 (로컬)

### 1) 환경변수 세팅
`backend/.env.example`을 복사해 `.env`를 만들고 값을 채웁니다.

```bash
cp backend/.env.example backend/.env
```

- Mongo URI, AWS 자격증명, S3 버킷 등 필요한 값을 입력합니다.

### 2) 백엔드 설치 & 실행
```bash
cd backend
npm install
npm start            # 기본 PORT=3000
```

### 3) 프론트엔드 보기
- 정적 서버: `npx serve frontend` 또는 원하는 정적 서버 사용
- HTML 직접 열기 가능  
- API 기본 호스트는 `http://localhost:3000`이며, 호스트가 localhost가 아니면 Render 데모 URL(`https://portfolio-backend-6op9.onrender.com`)을 사용하도록 JS가 설정되어 있습니다.

---

## 🔌 주요 API 요약 (server.js)

- `POST /users/signup` : 회원가입 (아이디 중복 체크, 단순 비밀번호 검증)
- `POST /users/login` : 로그인 (현재는 평문 비교로 개발용, 운영 시 해싱 필요)
- `PUT /api/users/:username` : 프로필 수정 (realname/bio/profilePic)
- `POST /upload-profile` : 프로필 이미지 업로드 → `/uploads/<file>` 경로 반환
- `POST /api/portfolios` : 입력 데이터로 HTML 생성 → S3 업로드 → Mongo 기록
- `GET /api/portfolios?user=<username>` : 사용자별 목록 + 썸네일 추출
- `GET /api/portfolios/:filename` : S3에서 HTML 불러오기
- `PUT /api/portfolios/:filename` : S3의 HTML 덮어쓰기
- `DELETE /api/portfolios/:filename` : S3 및 Mongo에서 삭제

---

## 🔑 환경 변수

`backend/.env.example` 참고

- `PORT` : 서버 포트
- `MONGODB_URI` : MongoDB 연결 문자열
- `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_BUCKET_NAME` : S3 업로드용 AWS 설정

---

## 📝 배포 메모

- 백엔드는 MongoDB와 S3에 접근 가능한 네트워크 환경이 필요합니다.
- 프론트엔드의 API 엔드포인트가 실제 백엔드 URL을 바라보는지 확인하세요.
- 현재 비밀번호는 평문으로 저장되므로 운영 환경에서는 반드시 해싱 로직(Bcrypt 등)과 HTTPS를 적용하세요.

즐겁게 포트폴리오를 발행해 보세요!🚀