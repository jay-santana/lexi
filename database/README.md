# Banco de Dados Lexi

## 1. Informações gerais

- Banco de dados: `lexi_db`
- SGBD: MySQL 8.0
- Modelo: Banco de dados relacional
- Estrutura: 8 tabelas

## 2. Estrutura de diretórios

```text
database/
├── docs/
│   ├── lexi_modelo.mwb
│   ├── dicionario_dados.md
│   └── DER.png
├── queries/
├── schema/
│   └── schema.sql
├── seeds/
│   └── dados_iniciais.sql
└── README.md
```

## 3. Estrutura do banco

O banco de dados é composto pelas seguintes tabelas:

1. `USUARIO`: armazena os dados dos usuários.
2. `CATEGORIA`: organiza os documentos por categorias.
3. `DOCUMENTO`: armazena os textos cadastrados.
4. `SESSAO_LEITURA`: registra as sessões de leitura.
5. `SOLICITACAO_SIMPLIFICACAO`: registra as solicitações de simplificação.
6. `VERSAO_SIMPLIFICADA`: armazena as versões simplificadas dos documentos.
7. `TERMO_GLOSSARIO`: armazena os termos e suas explicações.
8. `SINONIMO_TERMO`: armazena os sinônimos associados aos termos do glossário.

## 4. Documentação do banco

- `docs/lexi_modelo.mwb`: modelo do banco desenvolvido no MySQL Workbench.
- `docs/dicionario_dados.md`: descrição das tabelas, atributos, tipos de dados e relacionamentos.
- `docs/DER.png`: representação visual do Diagrama Entidade-Relacionamento.

## 5. Configuração inicial

1. Instale o MySQL Server e o MySQL Workbench.
2. Clone o repositório do projeto Lexi.
3. Abra `schema/schema.sql` no MySQL Workbench.
4. Execute o script para criar o banco e suas tabelas.
5. Verifique se as oito tabelas foram criadas.

Para inserir os dados de teste, execute o arquivo `seeds/dados_iniciais.sql` após criar o banco.

**Atenção:** o script de dados iniciais deve ser executado apenas uma vez em um banco recém-criado, pois não foi preparado para execução repetida.

## 6. Conexão com o backend

Configure as seguintes variáveis de ambiente:

- `DB_URL`: endereço de conexão com o banco.
- `DB_USERNAME`: usuário local do MySQL.
- `DB_PASSWORD`: senha local do MySQL.

A conexão padrão utilizada pelo backend é:

`jdbc:mysql://localhost:3306/lexi_db`

## 7. Regras da equipe

- Todos devem utilizar o banco `lexi_db`.
- Todos devem manter a estrutura sincronizada com o script oficial.
- Não enviar senhas ou credenciais para o GitHub.
- Alterações estruturais devem ser documentadas em scripts SQL.
- Toda alteração deve ser testada antes de ser compartilhada.
- Não modificar diretamente a estrutura do banco sem comunicar a equipe.

## 8. Importante

Cada integrante possui uma cópia local do banco de dados. A estrutura é compartilhada pelo GitHub por meio dos scripts SQL, mas os dados cadastrados localmente não são sincronizados automaticamente.