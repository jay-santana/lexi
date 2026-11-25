# Dicionário de Dados – Projeto Lexi

## 1. Apresentação

Este documento apresenta o dicionário de dados do banco de dados do projeto Lexi, descrevendo as tabelas, seus atributos, tipos de dados, chaves primárias e estrangeiras e suas respectivas finalidades.

O banco de dados utiliza o MySQL e é composto por oito tabelas: USUARIO, CATEGORIA, DOCUMENTO, SESSAO_LEITURA, SOLICITACAO_SIMPLIFICACAO, VERSAO_SIMPLIFICADA, TERMO_GLOSSARIO e SINONIMO_TERMO.

## 2. Descrição das tabelas

### 2.1 USUARIO

Armazena os dados dos usuários cadastrados na plataforma e suas preferências de leitura e visualização.

| Atributo | Tipo de dado | Restrições | Descrição |
|---|---|---|---|
| id_usuario | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Identificador do usuário. |
| nome | VARCHAR(120) | NULL | Nome do usuário. |
| email | VARCHAR(150) | UNIQUE, NULL | Endereço de e-mail. |
| hash_senha | VARCHAR(255) | NULL | Hash da senha cadastrada. |
| status_conta | ENUM('ATIVA', 'EXCLUIDA') | NOT NULL, DEFAULT 'ATIVA' | Situação da conta do usuário. |
| data_cadastro | DATETIME | NOT NULL | Data de cadastro. |
| data_exclusao | DATETIME | NULL | Data de exclusão da conta. |
| fonte_tipografica | VARCHAR(60) | NOT NULL | Fonte utilizada na leitura. |
| tema_visual | VARCHAR(30) | NOT NULL | Tema visual escolhido. |
| velocidade_audio | DECIMAL(3,2) | NOT NULL | Velocidade de reprodução do áudio. |
| mascara_foco_ativa | BOOLEAN | NOT NULL | Indica se a máscara de foco está ativada. |

### 2.2 CATEGORIA

Armazena as categorias utilizadas para classificar os documentos.

| Atributo | Tipo de dado | Restrições | Descrição |
|---|---|---|---|
| id_categoria | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Identificador da categoria. |
| nome | VARCHAR(80) | NOT NULL, UNIQUE | Nome da categoria. |
| descricao | VARCHAR(255) | NULL | Descrição da categoria. |
| ativa | BOOLEAN | NOT NULL | Indica se a categoria está ativa. |

### 2.3 DOCUMENTO

Armazena os textos e documentos disponibilizados na plataforma, incluindo seu conteúdo e informações de classificação.

| Atributo | Tipo de dado | Restrições | Descrição |
|---|---|---|---|
| id_documento | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Identificador do documento. |
| id_usuario | BIGINT UNSIGNED | FK, NULL | Usuário proprietário do documento. |
| id_categoria | BIGINT UNSIGNED | FK, NOT NULL | Categoria à qual o documento pertence. |
| titulo | VARCHAR(180) | NOT NULL | Título do documento. |
| conteudo_textual | LONGTEXT | NOT NULL | Conteúdo textual do documento. |
| nome_arquivo_original | VARCHAR(255) | NULL | Nome do arquivo enviado originalmente. |
| formato_original | ENUM('PDF', 'TXT', 'DIGITADO') | NOT NULL | Formato original do documento. |
| data_adicao | DATETIME | NOT NULL | Data de inclusão do documento. |
| data_atualizacao | DATETIME | NULL | Data da última atualização. |
| favorito | BOOLEAN | NOT NULL | Indica se o documento foi marcado como favorito. |

### 2.4 SESSAO_LEITURA

Registra as sessões de leitura realizadas pelos usuários, incluindo duração, progresso e recursos utilizados.

| Atributo | Tipo de dado | Restrições | Descrição |
|---|---|---|---|
| id_sessao | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Identificador da sessão. |
| id_documento | BIGINT UNSIGNED | FK, NULL | Documento associado à sessão. |
| inicio_sessao | DATETIME | NOT NULL | Data e hora de início. |
| fim_sessao | DATETIME | NULL | Data e hora de encerramento. |
| duracao_segundos | INT UNSIGNED | NOT NULL | Duração da sessão em segundos. |
| posicao_caractere | BIGINT UNSIGNED | NULL | Posição do último caractere lido. |
| leitura_concluida | BOOLEAN | NOT NULL | Indica se a leitura foi concluída. |
| utilizou_tts | BOOLEAN | NOT NULL | Indica se utilizou leitura em voz alta. |
| utilizou_mascara_foco | BOOLEAN | NOT NULL | Indica se utilizou a máscara de foco. |
| utilizou_destaque_palavras | BOOLEAN | NOT NULL | Indica se utilizou o destaque de palavras. |
| tipo_dispositivo | ENUM('COMPUTADOR', 'TABLET', 'CELULAR', 'OUTRO') | NULL | Tipo de dispositivo utilizado na leitura. |
| sistema_operacional | VARCHAR(80) | NULL | Sistema operacional do dispositivo. |
| navegador | VARCHAR(80) | NULL | Navegador utilizado. |

### 2.5 SOLICITACAO_SIMPLIFICACAO

Registra as solicitações de simplificação de texto realizadas durante as sessões de leitura.

| Atributo | Tipo de dado | Restrições | Descrição |
|---|---|---|---|
| id_solicitacao | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Identificador da solicitação. |
| id_sessao | BIGINT UNSIGNED | FK, NOT NULL | Sessão de leitura relacionada. |
| data_solicitacao | DATETIME | NOT NULL | Data e hora da solicitação. |
| status_solicitacao | ENUM('PENDENTE', 'CONCLUIDA', 'ERRO') | NOT NULL | Situação da solicitação de simplificação. |

### 2.6 VERSAO_SIMPLIFICADA

Armazena a versão simplificada do conteúdo de um documento, mantendo-a separada do texto original.

| Atributo | Tipo de dado | Restrições | Descrição |
|---|---|---|---|
| id_versao | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Identificador da versão simplificada. |
| id_documento | BIGINT UNSIGNED | FK, UNIQUE, NOT NULL | Documento relacionado à versão. |
| conteudo_simplificado | LONGTEXT | NOT NULL | Texto simplificado gerado. |
| data_geracao | DATETIME | NOT NULL | Data de geração da versão. |
| data_atualizacao | DATETIME | NOT NULL | Data da última atualização. |

### 2.7 TERMO_GLOSSARIO

Armazena palavras e seus respectivos significados e exemplos, associados aos documentos.

| Atributo | Tipo de dado | Restrições | Descrição |
|---|---|---|---|
| id_termo | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Identificador do termo. |
| id_documento | BIGINT UNSIGNED | FK, NOT NULL | Documento ao qual o termo pertence. |
| palavra | VARCHAR(120) | NOT NULL | Palavra selecionada. |
| significado | TEXT | NOT NULL | Explicação do significado. |
| exemplo | TEXT | NOT NULL | Exemplo de utilização da palavra. |
| imagem_url | VARCHAR(500) | NULL | Endereço da imagem relacionada ao termo. |

### 2.8 SINONIMO_TERMO

Armazena os sinônimos associados aos termos do glossário, permitindo que cada termo possua diferentes palavras com significado semelhante.

| Atributo | Tipo de dado | Restrições | Descrição |
|---|---|---|---|
| id_sinonimo | BIGINT UNSIGNED | PK, AUTO_INCREMENT | Identificador do sinônimo. |
| id_termo | BIGINT UNSIGNED | FK, NOT NULL | Termo ao qual o sinônimo está associado. |
| sinonimo | VARCHAR(255) | NOT NULL | Palavra ou expressão sinônima. |

## 3. Relacionamentos e chaves estrangeiras

As chaves estrangeiras estabelecem os relacionamentos entre as tabelas:

- DOCUMENTO.id_usuario referencia USUARIO.id_usuario.
- DOCUMENTO.id_categoria referencia CATEGORIA.id_categoria.
- SESSAO_LEITURA.id_documento referencia DOCUMENTO.id_documento.
- SOLICITACAO_SIMPLIFICACAO.id_sessao referencia SESSAO_LEITURA.id_sessao.
- VERSAO_SIMPLIFICADA.id_documento referencia DOCUMENTO.id_documento.
- TERMO_GLOSSARIO.id_documento referencia DOCUMENTO.id_documento.
- SINONIMO_TERMO.id_termo referencia TERMO_GLOSSARIO.id_termo.

## 4. Considerações finais

O dicionário de dados documenta a estrutura do banco de dados do Lexi, apresentando a finalidade de cada tabela e de seus atributos. Essa documentação facilita a compreensão, a manutenção e a implementação das operações de acesso aos dados, além de servir como referência para o desenvolvimento das consultas SQL e das funcionalidades da aplicação.

## 5. Regras de integridade referencial

As chaves estrangeiras estabelecem a integridade dos relacionamentos entre as tabelas. O banco de dados utiliza as seguintes regras:

| Relacionamento | ON UPDATE | ON DELETE |
|---|---|---|
| DOCUMENTO → USUARIO | CASCADE | SET NULL |
| DOCUMENTO → CATEGORIA | CASCADE | RESTRICT |
| SESSAO_LEITURA → DOCUMENTO | CASCADE | CASCADE |
| SOLICITACAO_SIMPLIFICACAO → SESSAO_LEITURA | CASCADE | CASCADE |
| VERSAO_SIMPLIFICADA → DOCUMENTO | CASCADE | CASCADE |
| TERMO_GLOSSARIO → DOCUMENTO | CASCADE | CASCADE |
| SINONIMO_TERMO → TERMO_GLOSSARIO | CASCADE | CASCADE |

**Significado das regras:**

- **CASCADE:** alterações na chave referenciada são propagadas para os registros relacionados. Na exclusão, os registros dependentes também são excluídos.
- **SET NULL:** quando um usuário é excluído, o campo `id_usuario` dos documentos relacionados recebe valor nulo, preservando os documentos.
- **RESTRICT:** impede a exclusão de uma categoria enquanto existirem documentos associados a ela.

Essas regras ajudam a manter a consistência dos dados e evitam referências inválidas entre as tabelas.