CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('user','admin') NOT NULL DEFAULT 'user',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- тексты игр, которые изменил администратор
CREATE TABLE IF NOT EXISTS game_texts (
  game_key VARCHAR(50) NOT NULL,
  text_key VARCHAR(50) NOT NULL,
  value    TEXT NOT NULL,
  PRIMARY KEY (game_key, text_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- администратор:
-- UPDATE users SET role = 'admin' WHERE email = 'ваш@email.ru';
 