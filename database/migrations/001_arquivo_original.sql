-- Execute no banco lexi_db já criado antes de atualizar o backend.
USE lexi_db;

-- Documentos anteriores continuam disponíveis na Biblioteca.
ALTER TABLE documento ADD COLUMN arquivo_original MEDIUMBLOB NULL;
