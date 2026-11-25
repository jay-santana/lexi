
USE lexi_db;

-- =====================================================
-- CONSULTAS SQL DO BANCO DE DADOS LEXI
-- 20 consultas e uma consulta extra
-- =====================================================


-- =====================================================
-- FILTROS E PESQUISA
-- =====================================================

-- 1. Quais usuários possuem conta ativa no Lexi?

SELECT
    id_usuario,
    nome,
    email
FROM usuario
WHERE status_conta = 'ATIVA'
ORDER BY nome;


-- 2. Quais documentos pertencem à categoria Literatura?

SELECT
    d.titulo,
    c.nome AS categoria
FROM documento AS d
INNER JOIN categoria AS c
    ON c.id_categoria = d.id_categoria
WHERE d.id_categoria = ANY (
    SELECT c2.id_categoria
    FROM categoria AS c2
    WHERE c2.nome = 'Literatura'
)
ORDER BY d.titulo;


-- 3. Quais documentos pertencem a um usuário específico?

SELECT
    u.nome AS usuario,
    d.titulo
FROM documento AS d
INNER JOIN usuario AS u
    ON u.id_usuario = d.id_usuario
WHERE d.id_usuario IN (
    SELECT u2.id_usuario
    FROM usuario AS u2
    WHERE u2.id_usuario = 1
)
ORDER BY d.titulo;


-- 4. Quais documentos estão marcados como favoritos?

SELECT
    id_documento,
    titulo,
    data_adicao
FROM documento
WHERE favorito = TRUE
ORDER BY titulo;


-- 5. Quais documentos foram importados no formato PDF?

SELECT
    titulo,
    formato_original,
    nome_arquivo_original
FROM documento
WHERE formato_original = 'PDF'
ORDER BY titulo;


-- 6. Quais documentos possuem a palavra leitura no título?

SELECT
    id_documento,
    titulo
FROM documento
WHERE titulo LIKE '%leitura%'
ORDER BY titulo;


-- =====================================================
-- RELACIONAMENTOS ENTRE TABELAS
-- =====================================================

-- 7. Quais são os títulos dos documentos e suas respectivas categorias?

SELECT
    documento.titulo,
    categoria.nome AS categoria
FROM documento
INNER JOIN categoria
    ON documento.id_categoria = categoria.id_categoria
ORDER BY categoria.nome, documento.titulo;


-- 8. Quais documentos pertencem a algum usuário com conta ativa?

SELECT
    u.nome AS usuario,
    d.titulo AS documento
FROM documento AS d
INNER JOIN usuario AS u
    ON u.id_usuario = d.id_usuario
WHERE d.id_usuario = SOME (
    SELECT u2.id_usuario
    FROM usuario AS u2
    WHERE u2.status_conta = 'ATIVA'
)
ORDER BY u.nome, d.titulo;


-- 9. Quais sessões de leitura foram registradas e a qual documento pertencem?

SELECT
    sessao_leitura.id_sessao,
    documento.titulo AS documento,
    sessao_leitura.inicio_sessao,
    sessao_leitura.duracao_segundos
FROM sessao_leitura
LEFT JOIN documento
    ON sessao_leitura.id_documento = documento.id_documento
ORDER BY sessao_leitura.inicio_sessao DESC;


-- 10. Quais solicitações de simplificação foram realizadas e a qual documento estão relacionadas?

SELECT
    solicitacao_simplificacao.id_solicitacao,
    solicitacao_simplificacao.status_solicitacao,
    sessao_leitura.id_sessao,
    documento.titulo AS documento
FROM solicitacao_simplificacao
INNER JOIN sessao_leitura
    ON solicitacao_simplificacao.id_sessao = sessao_leitura.id_sessao
LEFT JOIN documento
    ON sessao_leitura.id_documento = documento.id_documento
ORDER BY solicitacao_simplificacao.data_solicitacao DESC;


-- 11. Quais palavras do glossário estão associadas a cada documento?

SELECT
    documento.titulo AS documento,
    termo_glossario.palavra,
    termo_glossario.significado
FROM termo_glossario
INNER JOIN documento
    ON termo_glossario.id_documento = documento.id_documento
ORDER BY documento.titulo, termo_glossario.palavra;


-- 12. Quais sinônimos estão cadastrados para cada palavra do glossário e seu documento?

SELECT
    d.id_documento,
    d.titulo AS documento,
    tg.id_termo,
    tg.palavra,
    st.sinonimo
FROM documento AS d
INNER JOIN termo_glossario AS tg
    ON tg.id_documento = d.id_documento
LEFT JOIN sinonimo_termo AS st
    ON st.id_termo = tg.id_termo
ORDER BY d.titulo, d.id_documento, tg.palavra, tg.id_termo, st.sinonimo;


-- =====================================================
-- REGISTROS SEM CORRESPONDÊNCIA
-- =====================================================

-- 13. Quais usuários ainda não possuem documentos cadastrados?

SELECT
    u.id_usuario,
    u.nome
FROM usuario AS u
WHERE u.id_usuario NOT IN (
    SELECT d.id_usuario
    FROM documento AS d
    WHERE d.id_usuario IS NOT NULL
)
ORDER BY u.nome;


-- 14. Quais categorias ainda não possuem documentos?

SELECT
    categoria.id_categoria,
    categoria.nome
FROM categoria
LEFT JOIN documento
    ON categoria.id_categoria = documento.id_categoria
WHERE documento.id_documento IS NULL
ORDER BY categoria.nome;


-- 15. Quais documentos ainda não possuem sessões de leitura?

SELECT
    documento.id_documento,
    documento.titulo
FROM documento
LEFT JOIN sessao_leitura
    ON documento.id_documento = sessao_leitura.id_documento
WHERE sessao_leitura.id_sessao IS NULL
ORDER BY documento.titulo;


-- 16. Quais documentos ainda não possuem simplificação salva?

SELECT
    d.id_documento,
    d.titulo
FROM documento AS d
WHERE NOT EXISTS (
    SELECT 1
    FROM versao_simplificada AS vs
    WHERE vs.id_documento = d.id_documento
)
ORDER BY d.titulo, d.id_documento;


-- =====================================================
-- CONTAGENS E CÁLCULOS
-- =====================================================

-- 17. Quantos documentos existem em cada categoria?

SELECT
    categoria.nome AS categoria,
    COUNT(documento.id_documento) AS total_documentos
FROM categoria
LEFT JOIN documento
    ON categoria.id_categoria = documento.id_categoria
GROUP BY categoria.id_categoria, categoria.nome
ORDER BY categoria.nome;


-- 18. Quantas sessões de leitura cada documento possui?

SELECT
    documento.titulo AS documento,
    COUNT(sessao_leitura.id_sessao) AS total_sessoes
FROM documento
LEFT JOIN sessao_leitura
    ON documento.id_documento = sessao_leitura.id_documento
GROUP BY documento.id_documento, documento.titulo
ORDER BY total_sessoes DESC;


-- 19. Quais documentos possuem o maior número de sessões de leitura?

SELECT
    d.titulo AS documento,
    COUNT(sl.id_sessao) AS total_sessoes
FROM documento AS d
INNER JOIN sessao_leitura AS sl
    ON sl.id_documento = d.id_documento
GROUP BY d.id_documento, d.titulo
HAVING COUNT(sl.id_sessao) >= ALL (
    SELECT COUNT(sl2.id_sessao)
    FROM documento AS d2
    INNER JOIN sessao_leitura AS sl2
        ON sl2.id_documento = d2.id_documento
    GROUP BY d2.id_documento
)
ORDER BY d.id_documento;


-- 20. Qual é o total, a média, a maior e a menor duração das sessões de leitura?

SELECT
    SUM(duracao_segundos) AS tempo_total_segundos,
    AVG(duracao_segundos) AS duracao_media_segundos,
    MAX(duracao_segundos) AS maior_duracao_segundos,
    MIN(duracao_segundos) AS menor_duracao_segundos
FROM sessao_leitura;


-- =====================================================
-- CONSULTA EXTRA
-- =====================================================

-- 21. Quais documentos possuem duas ou mais sessões de leitura?

SELECT
    documento.titulo AS documento,
    COUNT(sessao_leitura.id_sessao) AS total_sessoes
FROM documento
INNER JOIN sessao_leitura
    ON documento.id_documento = sessao_leitura.id_documento
GROUP BY documento.id_documento, documento.titulo
HAVING COUNT(sessao_leitura.id_sessao) >= 2
ORDER BY total_sessoes DESC;
