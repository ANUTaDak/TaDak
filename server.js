require('dotenv').config();
const app  = require('./app');
const { loadModel } = require('./config/onnx');
const pool = require('./config/db');

const PORT = process.env.PORT || 3000;

async function start() {
  // 1. DB 연결 확인
  try {
    const conn = await pool.getConnection();
    conn.release();
    console.log('DB 연결 성공');
  } catch (err) {
    console.error('DB 연결 실패:', err.message);
    process.exit(1);
  }

  // 2. ONNX 모델 로드
  try {
    await loadModel();
  } catch (err) {
    console.error('모델 로드 실패:', err.message);
    process.exit(1);
  }

  // 3. 서버 시작
  app.listen(PORT, () => {
    console.log(`서버 실행 중: http://localhost:${PORT}`);
  });
}

start();
