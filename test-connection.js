const mysql = require('mysql2/promise');

async function testConnection() {
  console.log('=== MySQL 연결 테스트 ===\n');

  try {
    console.log('연결 정보:');
    console.log('- Host: localhost');
    console.log('- Port: 13307');
    console.log('- User: root');
    console.log('- Password: admin1234');
    console.log('- Database: test\n');

    console.log('연결 시도 중...');
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 13307,
      user: 'root',
      password: 'admin1234',
      database: 'test'
    });

    console.log('✅ 연결 성공!\n');

    // 현재 데이터베이스 확인
    const [db] = await connection.query('SELECT DATABASE() as db');
    console.log('현재 데이터베이스:', db[0].db);

    // 테이블 목록 확인
    const [tables] = await connection.query('SHOW TABLES');
    console.log('\n현재 테이블 목록:');
    if (tables.length === 0) {
      console.log('  (테이블 없음)');
    } else {
      tables.forEach(table => {
        console.log('  -', Object.values(table)[0]);
      });
    }

    await connection.end();
    console.log('\n연결 종료.');

  } catch (error) {
    console.error('\n❌ 연결 실패!');
    console.error('에러 코드:', error.code);
    console.error('에러 메시지:', error.message);

    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 해결 방법: MySQL 서버가 실행 중인지 확인하세요.');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 해결 방법: 사용자명 또는 비밀번호를 확인하세요.');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('\n💡 해결 방법: 데이터베이스 "test"가 존재하는지 확인하세요.');
    }
  }
}

testConnection();
