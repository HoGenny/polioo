# Polioo

포트폴리오를 **생성하고 발행**하기 위한 프로젝트로, **정적 프론트엔드 + Node/Express 백엔드** 구조로 구성되어 있습니다.

---

## 📁 구조 (Structure)

- `frontend/` – 정적 HTML/CSS/JS 페이지 및 에셋
- `backend/` – Express API (인증, 포트폴리오 CRUD, S3 업로드, MongoDB)
  - `server.js` : 메인 엔트리 포인트
  - `server1.js` : 레거시 디버그용 복사본
  - `models/`, `utils/`, `public/uploads` (`uploads`는 gitignored)

---

## 🚀 시작하기 (Getting Started)

1. 환경변수 템플릿 복사 후 값 채우기  
   `cp backend/.env.example backend/.env`  
   - Mongo URI, AWS 자격증명, S3 버킷 등 필요한 값을 입력합니다.

2. 백엔드 의존성 설치  
   `cd backend && npm install`

3. API 실행  
   `npm start` (기본값: `PORT=3000`)

4. 프론트엔드 실행  
   - HTML 파일을 직접 열거나  
   - 정적 서버로 실행합니다. 예: `npx serve frontend`  
   - 프론트엔드의 API 호출 주소가 백엔드 URL을 바라보도록 설정합니다.

---

## ✅ GitHub 업로드 준비 (GitHub Readiness)

- 시크릿/자격증명은 **환경변수로 분리**되어 코드에 포함되지 않습니다.
- `.gitignore`에 `node_modules`, `.env`, 업로드 파일, 빌드 산출물 등이 제외되어 있습니다.
- 프론트/백 분리 구조로 **배포 및 관리가 용이**합니다.

---

## 🚢 배포 메모 (Deployment Notes)

- 백엔드가 **MongoDB**와 **S3**에 네트워크로 접근 가능해야 하며, 필요한 환경변수가 설정되어 있어야 합니다.
- 실행 전, 샘플 `MONGODB_URI`를 본인의 연결 문자열로 교체하세요.