-- WaterHealth: schema MySQL 8
-- Regra: parâmetros ambientais apenas em resultados_parametros (EAV), nunca colunas em coletas.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS resultados_parametros;
DROP TABLE IF EXISTS iqa_faixas;
DROP TABLE IF EXISTS iqa_pesos;
DROP TABLE IF EXISTS coletas;
DROP TABLE IF EXISTS parametros;
DROP TABLE IF EXISTS pontos_coleta;
DROP TABLE IF EXISTS rios;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE rios (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT (CURRENT_TIMESTAMP(3)),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uk_rios_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pontos_coleta (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  rio_id INT UNSIGNED NOT NULL,
  identificador VARCHAR(128) NOT NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT (CURRENT_TIMESTAMP(3)),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uk_ponto_rio_ident (rio_id, identificador),
  KEY idx_pontos_rio (rio_id),
  CONSTRAINT fk_pontos_rio FOREIGN KEY (rio_id) REFERENCES rios (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE coletas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ponto_coleta_id INT UNSIGNED NOT NULL,
  data_coleta DATE NOT NULL,
  observacoes TEXT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT (CURRENT_TIMESTAMP(3)),
  PRIMARY KEY (id),
  UNIQUE KEY uk_coleta_ponto_data (ponto_coleta_id, data_coleta),
  KEY idx_coletas_data (data_coleta),
  CONSTRAINT fk_coletas_ponto FOREIGN KEY (ponto_coleta_id) REFERENCES pontos_coleta (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE parametros (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(255) NOT NULL,
  chave VARCHAR(128) NOT NULL,
  unidade VARCHAR(64) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT (CURRENT_TIMESTAMP(3)),
  PRIMARY KEY (id),
  UNIQUE KEY uk_parametros_chave (chave)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE resultados_parametros (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  coleta_id INT UNSIGNED NOT NULL,
  parametro_id INT UNSIGNED NOT NULL,
  valor DECIMAL(18, 8) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_resultado_coleta_param (coleta_id, parametro_id),
  KEY idx_resultados_param (parametro_id),
  CONSTRAINT fk_res_coleta FOREIGN KEY (coleta_id) REFERENCES coletas (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_res_param FOREIGN KEY (parametro_id) REFERENCES parametros (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- IQA: peso por parâmetro (soma normalizada a 1 no cálculo)
CREATE TABLE iqa_pesos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  parametro_id INT UNSIGNED NOT NULL,
  peso DECIMAL(5, 4) NOT NULL,
  ordem TINYINT UNSIGNED NOT NULL DEFAULT 0,
  versao TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uk_iqa_peso (parametro_id, versao),
  CONSTRAINT fk_iqa_peso_param FOREIGN KEY (parametro_id) REFERENCES parametros (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- IQA: faixas (valor mín. exclusivo em alguns casos — usar regra: valor > min_val AND (max_val NULL ou valor <= max_val)
CREATE TABLE iqa_faixas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  parametro_id INT UNSIGNED NOT NULL,
  min_val DECIMAL(18, 8) NULL,
  max_val DECIMAL(18, 8) NULL,
  nota TINYINT UNSIGNED NOT NULL,
  classificacao VARCHAR(64) NULL,
  ordem TINYINT UNSIGNED NOT NULL,
  versao TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_iqa_faixas_param (parametro_id, versao, ordem),
  CONSTRAINT fk_iqa_faixas_param FOREIGN KEY (parametro_id) REFERENCES parametros (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
