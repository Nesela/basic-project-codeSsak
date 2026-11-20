
USE qna_db;

-- 탈퇴 후 30일이 지난 회원의 개인정보 정리
-- 검증 전 자동 실행 방지를 위해 DISABLE 상태로 등록
CREATE EVENT IF NOT EXISTS cleanup_deleted_users
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_TIMESTAMP + INTERVAL 1 DAY
DISABLE
DO
    UPDATE users
    SET
        username = CONCAT('withdrawn_', id),
        password = SHA2(UUID(), 256),
        name = '탈퇴회원',
        phone_num = CONCAT('X', id),
        nickname = CONCAT('withdrawn_', id),
        refresh_token = NULL,
        anonymized_at = CURRENT_TIMESTAMP
    WHERE
        deleted_at IS NOT NULL
        AND deleted_at <= CURRENT_TIMESTAMP - INTERVAL 30 DAY
        AND anonymized_at IS NULL;
