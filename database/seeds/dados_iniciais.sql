
USE lexi_db;


-- 1. CATEGORIA
INSERT INTO categoria (nome)
VALUES
('Literatura'),
('Educação'),
('Ciências'),
('História'),
('Outros');

-- 2. USUARIO
-- Hashes fictícios, exclusivos para testes.
INSERT INTO usuario (nome, email, hash_senha)
VALUES
('Ana Silva', 'ana.teste@lexi.com', 'hash_teste_ana'),
('Pedro Santos', 'pedro.teste@lexi.com', 'hash_teste_pedro');

-- 3. DOCUMENTO
INSERT INTO documento
(id_usuario, id_categoria, titulo, conteudo_textual, formato_original)
VALUES
(1, 2, 'A importância da leitura',
 'A leitura contribui para o desenvolvimento do conhecimento.',
 'DIGITADO'),
(2, 1, 'O pequeno príncipe',
 'Uma história sobre amizade e imaginação.',
 'DIGITADO');

-- 4. SESSAO_LEITURA
INSERT INTO sessao_leitura
(id_documento, duracao_segundos, leitura_concluida,
 utilizou_tts, utilizou_mascara_foco, utilizou_destaque_palavras,
 tipo_dispositivo, sistema_operacional, navegador)
VALUES
(1, 300, TRUE, TRUE, TRUE, FALSE,
 'COMPUTADOR', 'Windows 11', 'Chrome'),
(2, 180, FALSE, TRUE, FALSE, TRUE,
 'CELULAR', 'Android', 'Chrome');

-- 5. SOLICITACAO_SIMPLIFICACAO
INSERT INTO solicitacao_simplificacao
(id_sessao, status_solicitacao)
VALUES
(1, 'CONCLUIDA'),
(2, 'ERRO');

-- 6. VERSAO_SIMPLIFICADA
INSERT INTO versao_simplificada
(id_documento, conteudo_simplificado)
VALUES
(1, 'Ler ajuda a desenvolver o conhecimento.'),
(2, 'Uma história que fala sobre amizade e imaginação.');

-- 7. TERMO_GLOSSARIO
INSERT INTO termo_glossario
(id_documento, palavra, significado, exemplo)
VALUES
(1, 'Aprendizagem',
 'Processo de aquisição de conhecimentos.',
 'A aprendizagem acontece durante os estudos.'),
(1, 'Imaginação',
 'Capacidade de criar imagens e ideias mentalmente.',
 'A criança usou a imaginação para criar uma história.'),
(2, 'Planeta',
 'Corpo celeste que orbita uma estrela.',
 'A Terra é um planeta.'),
(2, 'Amizade',
 'Relação de afeto e companheirismo entre pessoas.',
 'A amizade é importante na vida.');

-- 8. SINONIMO_TERMO
INSERT INTO sinonimo_termo (id_termo, sinonimo)
VALUES
(1, 'Aprendizado'),
(2, 'Fantasia'),
(3, 'Mundo'),
(4, 'Companheirismo');
