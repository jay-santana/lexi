-- Execute uma única vez em bancos que ainda não possuem a coluna.
USE lexi_db;

ALTER TABLE documento
ADD COLUMN arquivo_original LONGBLOB NULL
AFTER nome_arquivo_original;
