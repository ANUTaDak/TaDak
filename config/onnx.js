const path = require('path');
const ort  = require('onnxruntime-node');

let session = null;

async function loadModel() {
  const modelPath = path.join(__dirname, '../tire_learning.onnx');
  session = await ort.InferenceSession.create(modelPath);
  console.log('모델 로드 완료');
}

function getSession() {
  if (!session) throw new Error('모델이 아직 로드되지 않았습니다.');
  return session;
}

module.exports = { loadModel, getSession };
