const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function checkAndUpdatePassword() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 13307,
      user: 'root',
      password: 'admin1234',
      database: 'test'
    });

    console.log('✓ MySQL 연결 성공!\n');

    // 현재 비밀번호 확인
    const [users] = await connection.query('SELECT id, email, password FROM members LIMIT 5');
    console.log('현재 저장된 비밀번호 샘플:');
    console.table(users);

    // password123을 BCrypt로 암호화
    const plainPassword = 'password123';
    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    console.log('\npassword123을 암호화한 값:', hashedPassword);

    // 모든 회원의 비밀번호를 password123으로 업데이트
    console.log('\n모든 회원의 비밀번호를 password123으로 업데이트 중...');
    await connection.query('UPDATE members SET password = ?', [hashedPassword]);

    console.log('✓ 비밀번호 업데이트 완료!');

    // 업데이트 후 확인
    const [updated] = await connection.query('SELECT id, email, password FROM members LIMIT 3');
    console.log('\n업데이트 후:');
    console.table(updated);

    // 비밀번호 검증 테스트
    console.log('\n비밀번호 검증 테스트:');
    const isMatch = await bcrypt.compare(plainPassword, updated[0].password);
    console.log(`password123이 맞는지: ${isMatch ? '✓ 맞음' : '✗ 틀림'}`);

    await connection.end();
    console.log('\n✅ 완료! 이제 user1@example.com / password123 으로 로그인하세요.');
  } catch (error) {
    console.error('❌ 오류:', error.message);
  }
}

checkAndUpdatePassword();
