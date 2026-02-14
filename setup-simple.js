const mysql = require('mysql2/promise');

async function setupDatabase() {
  try {
    console.log('MySQL 연결 시도 중...');
    console.log('Host: localhost');
    console.log('Port: 13307');
    console.log('Database: test');

    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 13307,
      user: 'root',
      password: 'admin1234',
      database: 'test'
    });

    console.log('✓ MySQL 연결 성공!');

    // 기존 테이블이 있는지 확인
    const [tables] = await connection.query("SHOW TABLES LIKE 'members'");
    if (tables.length > 0) {
      console.log('⚠ members 테이블이 이미 존재합니다. 삭제 후 재생성합니다.');
      await connection.query('DROP TABLE members');
    }

    // 회원 테이블 생성
    console.log('회원 테이블 생성 중...');
    await connection.query(`
      CREATE TABLE members (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(20),
        gender ENUM('male', 'female') NOT NULL,
        age INT NOT NULL,
        department VARCHAR(100),
        role ENUM('admin', 'member', 'tester') NOT NULL DEFAULT 'member',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ 회원 테이블 생성 완료!');

    // 샘플 데이터 삽입
    console.log('샘플 데이터 삽입 중...');
    const members = [];

    // 100개의 샘플 데이터 생성
    const names = ['김민수', '이지은', '박준호', '최서연', '정우진', '강민지', '윤상호', '임수빈', '한동훈', '서예진'];
    const departments = ['개발팀', '기획팀', '디자인팀', '마케팅팀', '영업팀'];
    const roles = ['admin', 'member', 'tester'];
    const genders = ['male', 'female'];

    for (let i = 1; i <= 100; i++) {
      const name = names[i % names.length] + i;
      const email = `user${i}@example.com`;
      const phone = `010-${String(i).padStart(4, '0')}-${String(i * 10).padStart(4, '0')}`;
      const gender = genders[i % 2];
      const age = 20 + (i % 30);
      const department = departments[i % departments.length];
      const role = i % 10 === 0 ? 'admin' : i % 5 === 0 ? 'tester' : 'member';

      members.push([name, email, phone, gender, age, department, role]);
    }

    await connection.query(
      'INSERT INTO members (name, email, phone, gender, age, department, role) VALUES ?',
      [members]
    );

    console.log('✓ 샘플 데이터 삽입 완료!');

    // 결과 확인
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM members');
    console.log(`\n✅ 총 ${rows[0].count}개의 회원 데이터가 생성되었습니다!`);

    const [sample] = await connection.query('SELECT * FROM members LIMIT 5');
    console.log('\n샘플 데이터 (처음 5개):');
    console.table(sample);

    await connection.end();
    console.log('\n데이터베이스 설정이 완료되었습니다!');
  } catch (error) {
    console.error('\n❌ 오류 발생:', error.message);
    console.error('\n오류 상세:', error);
    process.exit(1);
  }
}

setupDatabase();
