CREATE DATABASE qna_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE qna_db;

DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS user_log;
DROP TABLE IF EXISTS questions;
DROP TABLE IF EXISTS answers;
DROP TABLE IF EXISTS answer_like;
DROP TABLE IF EXISTS faq;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS question_categories;
DROP TABLE IF EXISTS keyword;


CREATE TABLE users(
	id INT  PRIMARY KEY AUTO_INCREMENT,
	username VARCHAR(100) NOT NULL UNIQUE,
	password VARCHAR(255) NOT NULL,
	refresh_token VARCHAR(255),
	name VARCHAR(30) NOT NULL,
	phone_num  VARCHAR(20) NOT NULL UNIQUE,
	nickname VARCHAR(30) NOT NULL UNIQUE,
	user_type VARCHAR(30) NOT NULL,
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
	mod_at DATETIME,
    is_admin BOOLEAN NOT NULL DEFAULT FALSE,
	deleted_at DATETIME NULL,
    anonymized_at DATETIME NULL
);



CREATE TABLE user_log(
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    new_value VARCHAR(255) NOT NULL,
    old_value VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL
);


CREATE TABLE questions(
	id INT PRIMARY KEY AUTO_INCREMENT,
	user_id INT NOT NULL,
	FOREIGN KEY (user_id) REFERENCES users(id),
	title VARCHAR(200) NOT NULL,
	content TEXT NOT NULL,
	view_count INT DEFAULT 0 NOT NULL,
	is_solved TINYINT(1) DEFAULT 0 NOT NULL,
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
	updated_at DATETIME
);


CREATE TABLE answers(
	id INT PRIMARY KEY AUTO_INCREMENT,
	question_id INT NOT NULL,
	FOREIGN KEY (question_id) REFERENCES questions(id)
	ON DELETE CASCADE,
	user_id INT NOT NULL,
	FOREIGN KEY (user_id) REFERENCES users(id),
	content TEXT NOT NULL,
	is_accepted TINYINT(1) DEFAULT 0 NOT NULL,
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
	updated_at DATETIME,
	adopted_at DATETIME
);



CREATE TABLE answer_like(
	id INT PRIMARY KEY AUTO_INCREMENT,
	answers_id INT NOT NULL,
	FOREIGN KEY (answers_id) REFERENCES answers(id)
    ON DELETE CASCADE,
	user_id INT NOT NULL,
	FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE (user_id, answers_id)
);

CREATE TABLE faq(
	id INT PRIMARY KEY AUTO_INCREMENT,
	title TEXT NOT NULL,
	content TEXT NOT NULL,
	created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL
);


CREATE TABLE categories(
	id INT PRIMARY KEY AUTO_INCREMENT,
	tech_id INT NOT NULL,
	FOREIGN KEY (tech_id) REFERENCES categories(id),
	name VARCHAR(30) NOT NULL
);

CREATE TABLE question_categories(
	question_id INT NOT NULL,
	FOREIGN KEY (question_id) REFERENCES questions(id)
    ON DELETE CASCADE,
	category_id INT NOT NULL,
	FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- 관리자 문의 테이블
CREATE TABLE admin_inquiries (
    id INT PRIMARY KEY AUTO_INCREMENT,

    user_id INT NOT NULL,

    title VARCHAR(200) NOT NULL,

    content TEXT NOT NULL,

    status ENUM('PENDING', 'ANSWERED')
        NOT NULL DEFAULT 'PENDING',

    admin_id INT NULL,

    admin_reply TEXT NULL,

    created_at DATETIME
        DEFAULT CURRENT_TIMESTAMP NOT NULL,

    updated_at DATETIME NULL DEFAULT NULL,

    replied_at DATETIME NULL,

    CONSTRAINT fk_admin_inquiries_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_admin_inquiries_admin
        FOREIGN KEY (admin_id)
        REFERENCES users(id)
        ON DELETE SET NULL
);


CREATE TABLE keyword(
	id INT PRIMARY KEY AUTO_INCREMENT,
	keyword_ai JSON NOT NULL,
	faq_id INT NULL,
	FOREIGN KEY (faq_id) REFERENCES faq(id),
	answers_id INT NOT NULL,
	FOREIGN KEY (answers_id) REFERENCES answers(id)
);

CREATE VIEW user_question AS
SELECT
us.username as username, us.id as userId,
us.nickname as nickname, q.id as questionId
FROM users us
JOIN questions q ON us.id = q.user_id;

CREATE VIEW user_answer AS
SELECT
us.username as username,
us.nickname as nickname, us.id as userId,
an.id as answerId
FROM users us
JOIN answers an ON us.id = an.user_id;

DESC user_answer;
DESC user_question;

SHOW INDEX FROM users;


/* CREATE INDEX 인덱스명 ON 테이블명 (컬럼명); */

CREATE INDEX idx_questions_created ON questions(created_at);
CREATE INDEX idx_faq_created ON faq(created_at);

SELECT *
FROM keyword
WHERE keyword_ai = ["ORM", "토큰 초기화", "Raw Query"];

SHOW CREATE TABLE keyword;

