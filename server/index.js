require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MySQL 연결 풀 생성
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 회원 목록 조회
app.get('/api/members', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM members ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    console.error('회원 조회 오류:', error);
    res.status(500).json({ error: '회원 조회에 실패했습니다.' });
  }
});

// 회원 상세 조회
app.get('/api/members/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM members WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: '회원을 찾을 수 없습니다.' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('회원 상세 조회 오류:', error);
    res.status(500).json({ error: '회원 조회에 실패했습니다.' });
  }
});

// 회원 수정
app.put('/api/members/:id', async (req, res) => {
  try {
    const { name, email, phone, gender, age, department, role } = req.body;
    const [result] = await pool.query(
      'UPDATE members SET name = ?, email = ?, phone = ?, gender = ?, age = ?, department = ?, role = ? WHERE id = ?',
      [name, email, phone, gender, age, department, role, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '회원을 찾을 수 없습니다.' });
    }

    res.json({ message: '회원 정보가 수정되었습니다.' });
  } catch (error) {
    console.error('회원 수정 오류:', error);
    res.status(500).json({ error: '회원 수정에 실패했습니다.' });
  }
});

// 회원 삭제
app.delete('/api/members/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM members WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '회원을 찾을 수 없습니다.' });
    }

    res.json({ message: '회원이 삭제되었습니다.' });
  } catch (error) {
    console.error('회원 삭제 오류:', error);
    res.status(500).json({ error: '회원 삭제에 실패했습니다.' });
  }
});

app.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
});
