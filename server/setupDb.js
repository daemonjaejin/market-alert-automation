require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    console.log('MySQL 연결 성공!');

    const sqlFile = fs.readFileSync(path.join(__dirname, '..', 'setup.sql'), 'utf8');
    const statements = sqlFile.split(';').filter(stmt => stmt.trim());

    for (const statement of statements) {
      if (statement.trim()) {
        await connection.query(statement);
      }
    }

    console.log('회원 테이블 생성 및 데이터 삽입 완료!');

    const [rows] = await connection.query('SELECT COUNT(*) as count FROM members');
    console.log(`총 ${rows[0].count}개의 회원 데이터가 생성되었습니다.`);

    await connection.end();
  } catch (error) {
    console.error('데이터베이스 설정 오류:', error.message);
    process.exit(1);
  }
}

setupDatabase();
