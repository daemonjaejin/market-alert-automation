const mysql = require('mysql2/promise');

async function updateTable() {
  try {
    console.log('MySQL 연결 중...');
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 13307,
      user: 'root',
      password: 'admin1234',
      database: 'test'
    });

    console.log('✓ MySQL 연결 성공!');

    // 필드 추가
    console.log('\n필드 추가 중...');

    try {
      await connection.query(`
        ALTER TABLE members
        ADD COLUMN password VARCHAR(255) NOT NULL DEFAULT '$2a$10$N9qo8uLOickgx2ZMRZoMye7J/.VZWPN6Y6kHqJpDZw1JYPp6l9tFG',
        ADD COLUMN previous_password VARCHAR(255) NULL,
        ADD COLUMN is_locked CHAR(1) NOT NULL DEFAULT 'N',
        ADD COLUMN is_deleted CHAR(1) NOT NULL DEFAULT 'N'
      `);
      console.log('✓ 필드 추가 완료!');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('⚠ 필드가 이미 존재합니다. 스킵합니다.');
      } else {
        throw error;
      }
    }

    // 결과 확인
    const [columns] = await connection.query(`
      SELECT COLUMN_NAME, DATA_TYPE, COLUMN_DEFAULT
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = 'test' AND TABLE_NAME = 'members'
      ORDER BY ORDINAL_POSITION
    `);

    console.log('\n현재 members 테이블 구조:');
    console.table(columns);

    // 샘플 데이터 확인
    const [sample] = await connection.query('SELECT id, name, email, password, is_locked, is_deleted FROM members LIMIT 3');
    console.log('\n샘플 데이터:');
    console.table(sample);

    await connection.end();
    console.log('\n✅ 테이블 업데이트 완료!');
    console.log('\n📝 참고: 모든 회원의 초기 비밀번호는 "password123" 입니다.');
  } catch (error) {
    console.error('\n❌ 오류 발생:', error.message);
    process.exit(1);
  }
}

updateTable();
