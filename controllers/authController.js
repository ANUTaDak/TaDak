const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const pool   = require('../config/db');

async function register(req, res) {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ success: false, message: '아이디와 비밀번호를 입력해주세요.' });

  try {
    const [rows] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (rows.length > 0)
      return res.status(409).json({ success: false, message: '이미 존재하는 아이디입니다.' });

    const hashed = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashed]);

    return res.status(201).json({ success: true, message: '회원가입 완료' });
  } catch (err) {
    console.error('register 오류:', err);
    return res.status(500).json({ success: false, message: '서버 오류', error: err.message });
  }
}

async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ success: false, message: '아이디와 비밀번호를 입력해주세요.' });

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    const user   = rows[0];

    if (!user)
      return res.status(401).json({ success: false, message: '아이디 또는 비밀번호가 틀렸습니다.' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(401).json({ success: false, message: '아이디 또는 비밀번호가 틀렸습니다.' });

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '7d' }
    );

    return res.json({ success: true, token, username: user.username });
  } catch (err) {
    console.error('login 오류:', err);
    return res.status(500).json({ success: false, message: '서버 오류', error: err.message });
  }
}

module.exports = { register, login };
