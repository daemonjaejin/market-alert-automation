-- members 테이블에 필드 추가
ALTER TABLE members
ADD COLUMN password VARCHAR(255) NOT NULL DEFAULT '$2a$10$dummyHashForInitialUsers',
ADD COLUMN previous_password VARCHAR(255) NULL,
ADD COLUMN is_locked CHAR(1) NOT NULL DEFAULT 'N',
ADD COLUMN is_deleted CHAR(1) NOT NULL DEFAULT 'N';

-- 기존 데이터에 임시 비밀번호 설정 (password123)
UPDATE members SET password = '$2a$10$N9qo8uLOickgx2ZMRZoMye7J/.VZWPN6Y6kHqJpDZw1JYPp6l9tFG' WHERE password = '$2a$10$dummyHashForInitialUsers';
