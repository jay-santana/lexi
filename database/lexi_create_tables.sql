CREATE DATABASE IF NOT EXISTS lexi_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lexi_db;

CREATE TABLE IF NOT EXISTS usuario (
    id_usuario BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nome VARCHAR(120) NULL,
    email VARCHAR(150) NULL,
    hash_senha VARCHAR(255) NULL,
    status_conta ENUM('ATIVA', 'EXCLUIDA') NOT NULL DEFAULT 'ATIVA',
    data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_exclusao DATETIME NULL,
    fonte_tipografica VARCHAR(60) NOT NULL DEFAULT 'Lexend',
    tema_visual VARCHAR(30) NOT NULL DEFAULT 'CREME',
    velocidade_audio DECIMAL(3,2) NOT NULL DEFAULT 1.00,
    mascara_foco_ativa BOOLEAN NOT NULL DEFAULT FALSE,

    CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
    CONSTRAINT uq_usuario_email UNIQUE (email)
) ENGINE = InnoDB;


CREATE TABLE IF NOT EXISTS categoria (
    id_categoria BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nome VARCHAR(80) NOT NULL,
    descricao VARCHAR(255) NULL,
    ativa BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT pk_categoria PRIMARY KEY (id_categoria),
    CONSTRAINT uq_categoria_nome UNIQUE (nome)
) ENGINE = InnoDB;


CREATE TABLE IF NOT EXISTS documento (
    id_documento BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_usuario BIGINT UNSIGNED NULL,
    id_categoria BIGINT UNSIGNED NOT NULL,
    titulo VARCHAR(180) NOT NULL,
    conteudo_textual LONGTEXT NOT NULL,
    nome_arquivo_original VARCHAR(255) NULL,
    formato_original ENUM('PDF', 'TXT', 'DIGITADO') NOT NULL,
    data_adicao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao DATETIME NULL,
    favorito BOOLEAN NOT NULL DEFAULT FALSE,

    CONSTRAINT pk_documento PRIMARY KEY (id_documento),

    INDEX idx_documento_usuario (id_usuario),
    INDEX idx_documento_categoria (id_categoria),
    INDEX idx_documento_favorito (favorito),

    CONSTRAINT fk_documento_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario)
        ON UPDATE CASCADE
        ON DELETE SET NULL,

    CONSTRAINT fk_documento_categoria
        FOREIGN KEY (id_categoria)
        REFERENCES categoria (id_categoria)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE = InnoDB;


CREATE TABLE IF NOT EXISTS sessao_leitura (
    id_sessao BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_documento BIGINT UNSIGNED NULL,
    inicio_sessao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fim_sessao DATETIME NULL,
    duracao_segundos INT UNSIGNED NOT NULL DEFAULT 0,
    posicao_caractere BIGINT UNSIGNED NULL,
    leitura_concluida BOOLEAN NOT NULL DEFAULT FALSE,
    utilizou_tts BOOLEAN NOT NULL DEFAULT FALSE,
    utilizou_mascara_foco BOOLEAN NOT NULL DEFAULT FALSE,
    utilizou_destaque_palavras BOOLEAN NOT NULL DEFAULT FALSE,
    tipo_dispositivo ENUM('COMPUTADOR', 'TABLET', 'CELULAR', 'OUTRO') NULL,
    sistema_operacional VARCHAR(80) NULL,
    navegador VARCHAR(80) NULL,

    CONSTRAINT pk_sessao_leitura PRIMARY KEY (id_sessao),

    INDEX idx_sessao_documento_inicio (id_documento, inicio_sessao),

    CONSTRAINT fk_sessao_documento
        FOREIGN KEY (id_documento)
        REFERENCES documento (id_documento)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE = InnoDB;


CREATE TABLE IF NOT EXISTS solicitacao_simplificacao (
    id_solicitacao BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_sessao BIGINT UNSIGNED NOT NULL,
    data_solicitacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status_solicitacao ENUM('PENDENTE', 'CONCLUIDA', 'ERRO') NOT NULL,

    CONSTRAINT pk_solicitacao_simplificacao PRIMARY KEY (id_solicitacao),

    INDEX idx_solicitacao_data (data_solicitacao),
    INDEX idx_solicitacao_sessao (id_sessao),

    CONSTRAINT fk_solicitacao_sessao
        FOREIGN KEY (id_sessao)
        REFERENCES sessao_leitura (id_sessao)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- 6. VERSAO_SIMPLIFICADA
-- UNIQUE em id_documento garante no máximo uma versão salva
-- por documento.
-- ============================================================
CREATE TABLE IF NOT EXISTS versao_simplificada (
    id_versao BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_documento BIGINT UNSIGNED NOT NULL,
    conteudo_simplificado LONGTEXT NOT NULL,
    data_geracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_versao_simplificada PRIMARY KEY (id_versao),
    CONSTRAINT uq_versao_documento UNIQUE (id_documento),

    CONSTRAINT fk_versao_documento
        FOREIGN KEY (id_documento)s
        REFERENCES documento (id_documento)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE = InnoDB;


CREATE TABLE IF NOT EXISTS termo_glossario (
    id_termo BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_documento BIGINT UNSIGNED NOT NULL,
    palavra VARCHAR(120) NOT NULL,
    significado TEXT NOT NULL,
    exemplo TEXT NOT NULL,
    imagem_url VARCHAR(500) NULL,

    CONSTRAINT pk_termo_glossario PRIMARY KEY (id_termo),

    INDEX idx_termo_documento (id_documento),

    CONSTRAINT fk_termo_documento
        FOREIGN KEY (id_documento)
        REFERENCES documento (id_documento)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE = InnoDB;



-- ============================================================
-- 8. SINONIMO_TERMO
-- Cada sinônimo ocupa um registro próprio e referencia
-- o termo correspondente. A combinação termo + sinônimo
-- não pode ser duplicada.
-- ============================================================
CREATE TABLE IF NOT EXISTS sinonimo_termo (
    id_sinonimo BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_termo BIGINT UNSIGNED NOT NULL,
    sinonimo VARCHAR(255) NOT NULL,

    CONSTRAINT pk_sinonimo_termo PRIMARY KEY (id_sinonimo),
    CONSTRAINT uq_sinonimo_por_termo UNIQUE (id_termo, sinonimo),

    INDEX idx_sinonimo_termo (id_termo),

    CONSTRAINT fk_sinonimo_termo
        FOREIGN KEY (id_termo)
        REFERENCES termo_glossario (id_termo)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE = InnoDB;

SHOW TABLES;

DESCRIBE usuario;
DESCRIBE categoria;
DESCRIBE documento;
DESCRIBE sessao_leitura;
DESCRIBE solicitacao_simplificacao;
DESCRIBE versao_simplificada;
DESCRIBE termo_glossario;
DESCRIBE sinonimo_termo;


SELECT
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = DATABASE()
  AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME, CONSTRAINT_NAME;
