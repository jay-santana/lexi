# Banco de Dados Lexi

## 1. Informações gerais

- Banco de dados: `lexi_db`
- SGBD: MySQL 8.0
- Modelo: banco de dados relacional
- Estrutura: 7 entidades principais

## 2. Configuração inicial

1. Instale o MySQL Server e o MySQL Workbench.
2. Clone o repositório do projeto Lexi.
3. Abra o arquivo `lexi_create_tables.sql` no MySQL Workbench.
4. Execute o script.
5. Verifique se as sete tabelas foram criadas.

## 3. Conexão com o backend

Configure as variáveis de ambiente:

- `DB_USERNAME`: usuário local do MySQL.
- `DB_PASSWORD`: senha local do MySQL.

O backend utiliza a conexão:

`jdbc:mysql://localhost:3306/lexi_db`

## 4. Regras da equipe

- Todos devem utilizar o banco `lexi_db`.
- Todos devem manter a estrutura sincronizada com o script oficial.
- Não enviar senhas ou credenciais para o GitHub.
- Alterações estruturais devem ser registradas em arquivos SQL na pasta migrations.
- Toda alteração deve ser testada antes de ser compartilhada.
- Não modificar diretamente a estrutura do banco sem comunicar a equipe.

## 5. Importante

Cada integrante possui uma cópia local do banco. A estrutura deve ser compartilhada pelo GitHub, mas os dados cadastrados não são sincronizados automaticamente.