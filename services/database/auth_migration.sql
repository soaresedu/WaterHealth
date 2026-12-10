-- Auth + equipamentos + zona em pontos
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nome VARCHAR(255) NOT NULL,
  role ENUM('admin', 'engineer', 'analyst', 'public') NOT NULL DEFAULT 'analyst',
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT (CURRENT_TIMESTAMP(3)),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  token_hash VARCHAR(64) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT (CURRENT_TIMESTAMP(3)),
  PRIMARY KEY (id),
  KEY idx_refresh_user (user_id),
  KEY idx_refresh_hash (token_hash),
  CONSTRAINT fk_refresh_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Execute manualmente se a coluna ainda não existir:
-- ALTER TABLE pontos_coleta ADD COLUMN zona VARCHAR(128) NULL AFTER identificador;

CREATE TABLE IF NOT EXISTS equipamentos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ponto_coleta_id INT UNSIGNED NOT NULL,
  modelo VARCHAR(255) NOT NULL,
  frequencia_min SMALLINT UNSIGNED NOT NULL DEFAULT 15,
  ultimo_heartbeat DATETIME(3) NULL,
  status ENUM('ativo', 'inativo', 'manutencao') NOT NULL DEFAULT 'ativo',
  created_at DATETIME(3) NOT NULL DEFAULT (CURRENT_TIMESTAMP(3)),
  PRIMARY KEY (id),
  KEY idx_equip_ponto (ponto_coleta_id),
  CONSTRAINT fk_equip_ponto FOREIGN KEY (ponto_coleta_id) REFERENCES pontos_coleta (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Admin: npm run seed:admin (senha padrão Admin@123)
