<div align="center">

# LEXI — Descomplicando a Leitura

**Uma plataforma web de tecnologia assistiva para apoiar a leitura digital.**

[![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk)](https://www.java.com/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.2-6DB33F?logo=springboot)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vite.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql)](https://www.mysql.com/)

</div>

---

## 1. Apresentação

O **Lexi** é uma plataforma web de tecnologia assistiva desenvolvida com o propósito de apoiar a leitura de textos em ambiente digital, com atenção especial às necessidades de pessoas com dislexia.

A proposta é oferecer um ambiente no qual o usuário possa acessar sua conta, inserir ou importar documentos, organizar seus textos em uma biblioteca pessoal e abrir o conteúdo em um leitor digital.

O projeto foi desenvolvido como parte de um **Projeto Integrador** do curso de Ciência da Computação da Universidade do Estado do Rio Grande do Norte (UERN), envolvendo as disciplinas de **Análise de Projeto**, **Programação Orientada a Objetos** e **Banco de Dados**.

## 2. Objetivo do projeto

Desenvolver uma plataforma que contribua para uma experiência de leitura digital mais acessível, organizada e acolhedora, favorecendo a autonomia do usuário no acesso aos seus textos.

### Funcionalidades implementadas

- **Cadastro e autenticação:** criação de conta, login, manutenção de sessão e logout.
- **Biblioteca pessoal:** listagem dos documentos associados ao usuário autenticado.
- **Inserção de texto:** cadastro de textos digitados ou colados na plataforma.
- **Importação de arquivos:** envio de documentos TXT e PDF com conteúdo textual selecionável.
- **Leitura de documentos:** consulta e abertura do conteúdo salvo no leitor.
- **Gerenciamento de documentos:** renomeação e exclusão de documentos.
- **Download do original:** recuperação do arquivo TXT ou PDF enviado pelo usuário.

## 3. Demonstração do funcionamento

O fluxo principal do sistema ocorre da seguinte forma:

1. O usuário acessa o Lexi e realiza o login.
2. O usuário digita um texto ou seleciona um arquivo TXT ou PDF pesquisável.
3. O frontend envia os dados ao backend por meio de uma requisição HTTP.
4. O backend valida a sessão e processa a solicitação.
5. A camada de serviço aplica as regras de negócio e a camada de repositório realiza a persistência no MySQL.
6. O documento salvo aparece na Biblioteca do usuário.
7. O usuário pode abrir, renomear, baixar o arquivo original ou excluir o documento.

### Arquitetura da aplicação

```text
┌──────────────────────────────────────────┐
│                 FRONTEND                 │
│                React + Vite              │
│       Interface e interação do usuário   │
└─────────────────────┬────────────────────┘
                      │
             Requisições HTTP
                / API REST
                      │
┌─────────────────────▼────────────────────┐
│                 BACKEND                  │
│            Java + Spring Boot            │
│      Controllers, Services e Repositories│
└─────────────────────┬────────────────────┘
                      │
                  JDBC / SQL
                      │
┌─────────────────────▼────────────────────┐
│              BANCO DE DADOS              │
│                  MySQL                   │
│          Persistência das informações    │
└──────────────────────────────────────────┘
```

O frontend não acessa o banco diretamente. A comunicação entre React e Spring Boot acontece por meio de uma API REST, utilizando requisições HTTP. O backend acessa o MySQL por JDBC, executando comandos SQL.

## 3.1. Visualização da interface

As imagens abaixo apresentam três telas principais do Lexi: a página inicial, o ambiente de leitura e a Biblioteca pessoal.

<p align="center">
  <img src="docs/images/inicial.png" alt="Página inicial do Lexi" width="32%">
  <img src="docs/images/biblioteca.png" alt="Biblioteca pessoal do Lexi" width="32%">
  <img src="docs/images/leitor.png" alt="Leitor de textos do Lexi" width="32%">
</p>

<p align="center">
  <sub>Página inicial • Leitor • Biblioteca</sub>
</p>

## 3.2. Demonstração do sistema

Assista ao vídeo para conhecer o funcionamento do Lexi, desde a autenticação até a inserção, consulta e gerenciamento de documentos na Biblioteca.

[![Demonstração do Lexi](https://docs/images/inicial.png)](https://www.youtube.com/watch?v=OaDgFbRWhCs)

## 3.2. Demonstração do sistema

Assista ao vídeo para conhecer o funcionamento do Lexi, desde a autenticação até a inserção, consulta e gerenciamento de documentos na Biblioteca.

[**▶ Clique aqui para assistir à demonstração do Lexi no YouTube.**](https://www.youtube.com/watch?v=OaDgFbRWhCs)

## 4. Operações CRUD da Biblioteca

O gerenciamento de documentos utiliza as quatro operações fundamentais do CRUD:

| Operação | Significado | Funcionalidade no Lexi |
|---|---|---|
| **Create** | Criar | Salvar um texto ou importar um arquivo |
| **Read** | Ler/consultar | Listar documentos e abrir seu conteúdo |
| **Update** | Atualizar | Renomear o título de um documento |
| **Delete** | Excluir | Remover um documento da Biblioteca |

A operação de atualização integrada nesta versão altera o **título** do documento. A edição do conteúdo textual já salvo não faz parte do fluxo integrado apresentado.

## 5. Tecnologias utilizadas

### Frontend
- **React:** construção da interface e dos componentes.
- **Vite:** ferramenta de desenvolvimento e build do frontend.
- **JavaScript:** lógica da interface e comunicação com a API.
- **HTML5 e CSS3:** estrutura e apresentação visual.

### Backend
- **Java 21:** linguagem utilizada na implementação do servidor.
- **Spring Boot 4.1.2:** estrutura da aplicação backend e criação dos endpoints REST.
- **Maven:** gerenciamento do projeto e das dependências Java.
- **JDBC:** comunicação direta entre Java e MySQL.
- **Apache PDFBox:** extração de conteúdo textual de arquivos PDF pesquisáveis.

### Banco de dados
- **MySQL 8:** sistema gerenciador de banco de dados relacional.
- **MySQL Workbench:** ferramenta utilizada para administração, modelagem e execução de comandos SQL.
- **InnoDB:** mecanismo de armazenamento das tabelas.
- **utf8mb4:** conjunto de caracteres utilizado no esquema.

## 6. Organização do backend

O backend foi estruturado em camadas para separar responsabilidades:

| Camada | Responsabilidade |
|---|---|
| **Controller** | Receber requisições HTTP, validar entradas e retornar respostas. |
| **Service** | Aplicar regras de negócio e coordenar operações. |
| **Repository** | Executar comandos SQL e realizar o acesso aos dados por JDBC. |
| **DTOs** | Transportar dados entre as requisições, respostas e camadas da aplicação. |
| **Model** | Representar tipos e estruturas utilizados pelo domínio da aplicação. |

O acesso ao banco é feito com JDBC diretamente. O projeto não utiliza JPA, Hibernate ou Spring Data JPA para a persistência.

## 7. Banco de dados

O banco utilizado pelo projeto é denominado **`lexi_db`** e possui oito tabelas:

| Tabela | Finalidade |
|---|---|
| `USUARIO` | Dados da conta e preferências atuais do usuário. |
| `CATEGORIA` | Classificação dos documentos. |
| `DOCUMENTO` | Conteúdo textual original salvo e metadados do documento. |
| `SESSAO_LEITURA` | Registro das sessões de leitura. |
| `SOLICITACAO_SIMPLIFICACAO` | Solicitações de simplificação associadas a sessões. |
| `VERSAO_SIMPLIFICADA` | Versão simplificada salva, separada do documento original. |
| `TERMO_GLOSSARIO` | Palavras, significados e exemplos associados aos documentos. |
| `SINONIMO_TERMO` | Sinônimos individuais associados aos termos do glossário. |

### Principais relacionamentos

- Um usuário pode possuir vários documentos.
- Uma categoria pode classificar vários documentos.
- Um documento pode possuir várias sessões de leitura.
- Uma sessão pode registrar várias solicitações de simplificação.
- Um documento pode possuir zero ou uma versão simplificada salva.
- Um documento pode possuir vários termos de glossário.
- Um termo pode possuir vários sinônimos.

### Decisões de modelagem

- **Preservação do original:** `VERSAO_SIMPLIFICADA` permanece separada de `DOCUMENTO`, evitando substituir o conteúdo original pela versão simplificada.
- **Sinônimos normalizados:** cada sinônimo é armazenado em uma linha própria na tabela `SINONIMO_TERMO`.
- **Integridade referencial:** chaves primárias e estrangeiras estabelecem a identificação e os relacionamentos entre os registros.
- **Restrições de unicidade:** restrições `UNIQUE` evitam duplicidades específicas, como mais de uma versão simplificada salva para o mesmo documento e repetição do mesmo sinônimo para um termo.

O script SQL de criação do banco deve ser executado no MySQL antes de iniciar a aplicação, conferindo se corresponde à versão atual do backend.

## 8. Endpoints principais

Os endpoints abaixo representam as operações de documentos implementadas no backend:

| Método HTTP | Endpoint | Descrição |
|---|---|---|
| `POST` | `/api/textos` | Salvar um texto digitado. |
| `GET` | `/api/textos` | Listar documentos do usuário autenticado. |
| `GET` | `/api/textos/{id}` | Consultar o conteúdo de um documento. |
| `POST` | `/api/textos/arquivos` | Importar arquivo TXT ou PDF. |
| `GET` | `/api/textos/{id}/arquivo` | Baixar o arquivo original. |
| `PUT` | `/api/textos/{id}/titulo` | Renomear um documento. |
| `DELETE` | `/api/textos/{id}` | Excluir um documento. |

As operações que acessam a Biblioteca dependem de uma sessão autenticada. O backend utiliza o identificador do usuário da sessão para restringir o acesso aos documentos pertencentes àquela conta.

## 9. Como executar o projeto

### Pré-requisitos

Antes de executar, instale e configure:

- Git;
- Java JDK 21;
- Node.js e npm;
- MySQL 8;
- MySQL Workbench (recomendado).

### 9.1. Clonar o repositório

```bash
git clone https://github.com/jay-santana/lexi.git
cd lexi
```

### 9.2. Criar o banco de dados

1. Abra o MySQL Workbench.
2. Conecte-se à instância local do MySQL.
3. Abra o script `schema.sql` disponibilizado no projeto.
4. Confira se o script corresponde à estrutura atual do backend.
5. Execute o script para criar o banco `lexi_db` e suas tabelas.

### 9.3. Configurar o backend

Configure os dados de conexão com o MySQL nas propriedades de configuração do backend, conforme os parâmetros esperados pelo projeto:

- URL de conexão;
- usuário do MySQL;
- senha do MySQL;
- driver JDBC.

Não compartilhe ou envie credenciais reais para o repositório. Utilize configurações locais ou variáveis de ambiente, conforme a configuração adotada pela equipe.

### 9.4. Executar o backend

No terminal, acesse a pasta do backend:

```bash
cd backend
```

No Windows, execute:

```bash
.\mvnw.cmd spring-boot:run
```

No Linux ou macOS, execute:

```bash
./mvnw spring-boot:run
```

### 9.5. Executar o frontend

Em outro terminal, acesse a pasta do frontend:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

Acesse no navegador o endereço local apresentado pelo Vite no terminal. Mantenha o backend e o MySQL em execução para utilizar as funcionalidades que dependem da API e da persistência.

## 10. Testes e validação

O projeto foi validado por meio de testes automatizados no backend e build do frontend.

Comandos úteis:

**Backend:**

```bash
.\mvnw.cmd test
```

**Frontend:**

```bash
npm run build
```

A execução dos testes e do build deve ser repetida no ambiente local após alterações no código.

## 11. Possíveis evoluções

Entre as melhorias previstas para versões futuras estão:

- Integração da simplificação de textos com Inteligência Artificial, mediante solicitação do usuário.
- Apoio à compreensão por meio de glossário interativo.
- Integração de recursos de leitura em voz alta (TTS).
- Ampliação dos recursos de personalização visual e auditiva.
- Integração completa dos controles de favoritos e acompanhamento de leitura na interface.
- Ampliação dos testes e validações de acessibilidade com usuários.

## 12. Equipe de desenvolvimento

Projeto desenvolvido por estudantes do curso de Ciência da Computação da Universidade do Estado do Rio Grande do Norte (UERN).

- **Guilherme de Sousa** — [GitHub](https://github.com/Gui3me).
- **Joelson Dias** — [GitHub](https://github.com/JaelsonDiasJr).
- **Jayanny Santana** — [GitHub](https://github.com/jay-santana).
- **Maria Clara Sousa** — [GitHub](https://github.com/clarasousa13).

---

<div align="center">

**LEXI — Descomplicando a Leitura**

Desenvolvido com dedicação pela equipe Lexi. 💜

</div>
