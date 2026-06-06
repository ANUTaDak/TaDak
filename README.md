# Tire Check API

타이어 이미지를 업로드하면 AI 모델이 상태를 분석해 안전 여부를 반환하는 REST API 서버입니다.

## 기술 스택

- **Runtime** — Node.js + Express
- **AI 추론** — ONNX Runtime (tire_learning.onnx)
- **인증** — JWT (Bearer Token)
- **DB** — MySQL 8+
- **이미지 처리** — Sharp

## 프로젝트 구조

```
├── server.js                  # 진입점 (DB 확인 → 모델 로드 → 서버 시작)
├── app.js                     # Express 앱, 라우터 등록
├── config/
│   ├── db.js                  # MySQL 커넥션 풀
│   ├── onnx.js                # ONNX 모델 싱글톤
│   └── swagger.js             # Swagger 정의
├── controllers/
│   ├── authController.js      # 회원가입 / 로그인
│   └── predictController.js   # 이미지 전처리 + 추론 + DB 저장
├── middlewares/
│   └── auth.js                # JWT 검증
├── routes/
│   ├── auth.js                # POST /auth/register, /auth/login
│   └── predict.js             # POST /predict
├── db/
│   └── schema.sql             # DB 스키마
└── test.html                  # 브라우저 테스트 UI
```

## 시작하기

### 1. 패키지 설치

```bash
npm install
```

### 2. 환경변수 설정

```bash
cp .env.example .env
```

`.env` 파일을 열어 값을 채웁니다.

```env
PORT=3000
JWT_SECRET=강력한_랜덤_문자열

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=비밀번호
DB_NAME=tirecheck
```

### 3. DB 초기화

```bash
mysql -u root -p < db/schema.sql
```

### 4. 모델 파일 배치

`tire_learning.onnx` 파일을 프로젝트 루트에 복사합니다.

### 5. 서버 실행

```bash
npm start
```

정상 시작 시 아래 메시지가 출력됩니다.

```
DB 연결 성공
모델 로드 완료
서버 실행 중: http://localhost:3000
```

## API 문서

서버 실행 후 브라우저에서 확인:

```
http://localhost:3000/api-docs
```

## API 요약

| Method | Endpoint | 인증 | 설명 |
|--------|----------|------|------|
| POST | `/auth/register` | 불필요 | 회원가입 |
| POST | `/auth/login` | 불필요 | 로그인 (JWT 발급) |
| POST | `/predict` | Bearer Token | 타이어 이미지 분석 |
| GET  | `/health` | 불필요 | 서버 상태 확인 |

### 회원가입

```http
POST /auth/register
Content-Type: application/json

{
  "username": "user1",
  "password": "password123"
}
```

### 로그인

```http
POST /auth/login
Content-Type: application/json

{
  "username": "user1",
  "password": "password123"
}
```

```json
{
  "success": true,
  "token": "eyJhbGci...",
  "username": "user1"
}
```

### 타이어 분석

```http
POST /predict
Authorization: Bearer eyJhbGci...
Content-Type: multipart/form-data

image: <파일>
```

```json
{
  "success": true,
  "score": 0.823,
  "status": "normal",
  "label": "정상 타이어",
  "safe": true,
  "message": "타이어 안전 스코어: 0.823 → 정상 타이어"
}
```

| score 범위 | status | safe |
|-----------|--------|------|
| 0.75 이상 | normal | true |
| 0.4 ~ 0.69 | warning | false |
| 0.4 미만 | bad | false |
