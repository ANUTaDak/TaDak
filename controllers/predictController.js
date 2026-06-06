const sharp = require('sharp');
const ort   = require('onnxruntime-node');
const { getSession } = require('../config/onnx');
const pool  = require('../config/db');

async function preprocessImage(buffer) {
  const { data, info } = await sharp(buffer)
    .resize(224, 224)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const float32 = new Float32Array(3 * height * width);

  for (let h = 0; h < height; h++) {
    for (let w = 0; w < width; w++) {
      const px = (h * width + w) * 3;
      float32[0 * height * width + h * width + w] = data[px]     / 255.0;
      float32[1 * height * width + h * width + w] = data[px + 1] / 255.0;
      float32[2 * height * width + h * width + w] = data[px + 2] / 255.0;
    }
  }

  return float32;
}

function judge(score) {
  if (score >= 0.76) return { status: 'normal',  label: '정상 타이어', safe: true  };
  if (score >= 0.4) return { status: 'warning', label: '주의 필요',   safe: false };
  return               { status: 'bad',     label: '위험 타이어', safe: false };
}

async function predict(req, res) {
  if (!req.file)
    return res.status(400).json({ success: false, message: '이미지 파일이 없습니다. (field: image)' });

  try {
    const float32     = await preprocessImage(req.file.buffer);
    const inputTensor = new ort.Tensor('float32', float32, [1, 3, 224, 224]);
    const session     = getSession();

    const results = await session.run({ [session.inputNames[0]]: inputTensor });
    const score   = results[session.outputNames[0]].data[0];
    const rounded = Math.round(score * 1000) / 1000;
    const verdict = judge(rounded);

    await pool.query(
      'INSERT INTO analysis_logs (user_id, score, status, image_name) VALUES (?, ?, ?, ?)',
      [req.user.id, rounded, verdict.status, req.file.originalname || null]
    );

    return res.json({
      success: true,
      score:   rounded,
      ...verdict,
      message: `타이어 안전 스코어: ${rounded} → ${verdict.label}`,
    });
  } catch (err) {
    console.error('추론 오류:', err);
    return res.status(500).json({ success: false, message: '추론 중 오류 발생', error: err.message });
  }
}

module.exports = { predict };
