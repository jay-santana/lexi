-- Estrutura da tabela usuario do script oficial, compatível com H2 no modo MySQL.
CREATE TABLE IF NOT EXISTS usuario (
    id_usuario BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nome VARCHAR(120) NULL,
    email VARCHAR_IGNORECASE(150) NULL,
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
);
