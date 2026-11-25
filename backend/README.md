# Backend Lexi

## Executar pelo terminal do VS Code

Requisitos: JDK 21 ou superior e MySQL com o banco `lexi_db` criado pelo script
`../database/lexi_create_tables.sql`. O projeto inclui o Maven Wrapper; não é
necessário instalar o Maven separadamente.

Na raiz do projeto, usando PowerShell:

```powershell
cd backend
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "sua-senha-local"
.\mvnw.cmd spring-boot:run
```

Informe a senha do seu MySQL apenas no terminal. Não a salve nos arquivos do
projeto. Se necessário, configure `DB_URL` para outro endereço de conexão.
A API utiliza a porta `8080` por padrão.

## Cadastro de usuários — LEXI-005

O acesso ao banco usa Java com JDBC (`java.sql` e `javax.sql`), através do driver
MySQL. As instruções SQL estão escritas em `UsuarioRepository`: consulta de e-mail,
inserção do usuário e leitura do registro inserido. Os parâmetros são enviados
por `PreparedStatement`, e as conexões, comandos e resultados são fechados com
`try-with-resources`. A inserção e a leitura usam a mesma transação JDBC, com
`commit` em caso de sucesso e `rollback` se uma operação SQL falhar.

O Spring Boot fornece a camada HTTP e a configuração do `DataSource`. A classe
`UsuarioRepository` pode ser usada sem Spring: recebe um `DataSource` no construtor
e utiliza somente JDBC para a persistência. As classes da pasta `entity` são
objetos Java comuns; não há anotações de mapeamento, JPA, Hibernate ou geração
automática de tabelas. A estrutura do banco continua sendo definida pelo SQL do
grupo.

`POST http://localhost:8080/api/usuarios`

Cabeçalho: `Content-Type: application/json`

```json
{
  "nome": "Ana Silva",
  "email": "ana@exemplo.com",
  "senha": "Senha123!"
}
```

Regras implementadas:

- Nome obrigatório, com até 120 caracteres após remover espaços nas extremidades.
- E-mail obrigatório e válido, com até 150 caracteres. Espaços nas extremidades
  são removidos e o endereço é salvo em letras minúsculas.
- E-mail único, inclusive quando diferir apenas entre maiúsculas e minúsculas.
- Senha obrigatória, entre 8 e 128 caracteres. Espaços e caracteres Unicode são
  preservados na senha.
- A senha é armazenada somente como hash PBKDF2 com salt aleatório. O prefixo
  `{pbkdf2@SpringSecurity_v5_8}` identifica o formato para futura autenticação
  usando o mesmo `PasswordEncoder`.
- Conta criada com status `ATIVA` e data de cadastro gerada pelo banco.
- Preferências iniciais definidas no SQL: fonte `Lexend`, tema `CREME`, velocidade
  de áudio `1.00` e máscara de foco desativada.
- A resposta contém somente os dados públicos do cadastro, sem senha ou hash.

O hash usa o módulo de criptografia do Spring Security, conforme a
[documentação de armazenamento de senhas](https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html).

Resposta de sucesso: **201 Created**.

```json
{
  "idUsuario": 1,
  "nome": "Ana Silva",
  "email": "ana@exemplo.com",
  "statusConta": "ATIVA",
  "dataCadastro": "2026-11-15T19:00:00"
}
```

O identificador e a data acima são exemplos. Erros usam o formato Problem Detail:

| Status | Situação |
| --- | --- |
| `400 Bad Request` | Campos inválidos ou JSON ausente/malformado. Erros de validação incluem o mapa `erros` com mensagens por campo. |
| `409 Conflict` | E-mail já cadastrado, inclusive quando a duplicidade é detectada pela restrição única do banco em requisições simultâneas. |
| `500 Internal Server Error` | Falha no acesso ao banco, sem expor SQL ou credenciais na resposta. |

### Testar manualmente

Com o backend em execução, abra outro terminal PowerShell:

```powershell
$cadastro = @{
  nome = "Ana Silva"
  email = "ana@exemplo.com"
  senha = "Senha123!"
} | ConvertTo-Json

Invoke-RestMethod -Method Post `
  -Uri "http://localhost:8080/api/usuarios" `
  -ContentType "application/json; charset=utf-8" `
  -Body $cadastro
```

Esse teste grava um usuário no seu MySQL. Repetir o mesmo e-mail deve retornar
`409 Conflict`.

## Testes automatizados

Na pasta `backend`:

```powershell
.\mvnw.cmd test
```

Os testes usam H2 em memória, em modo de compatibilidade MySQL, com configuração
somente em `src/test/resources/application.properties`. A tabela de teste é criada
por SQL explícito em `src/test/resources/sql/schema-test.sql`, seguindo a estrutura
da tabela `usuario` oficial. `VARCHAR_IGNORECASE` simula a comparação de e-mails
sem diferenciar maiúsculas e minúsculas da collation MySQL. Não exigem credenciais
nem alteram o MySQL local. Cobrem cadastro válido, preferências iniciais, hash e
verificação da senha, e-mail duplicado, limites dos campos, JSON inválido e
tratamento de texto SQL como dado.

A configuração de execução continua usando MySQL e depende da execução prévia do
script oficial do grupo. Os testes H2 não substituem a conferência manual com o
MySQL da equipe.

A alteração de preferências e o frontend são tarefas separadas.

## Requisitos da disciplina para próximas tarefas

O cadastro sozinho corresponde à criação (Create), e não a um CRUD completo.
Em branches próprias, o grupo ainda precisa concluir uma funcionalidade com
criação, consulta, alteração e exclusão, além do formulário de consulta usando
uma das instruções SQL definidas na disciplina de Banco de Dados. Esta branch
permanece limitada ao cadastro de usuários no backend.



## Testar o login pela tela

1. Inicie o MySQL e crie o banco usando `../database/lexi_create_tables.sql`, caso ainda não exista.
2. Configure `DB_USERNAME` e `DB_PASSWORD` no ambiente e inicie o backend como explicado acima.
3. Na pasta `frontend`, execute `npm install` e depois `npm run dev`.
4. Acesse `http://localhost:5173/login` e informe o e-mail e a senha de um usuário cadastrado.

O login consulta o usuário no MySQL e compara a senha com o hash salvo no banco.
Após autenticar, o servidor mantém uma sessão em memória por até 30 minutos de
inatividade. A tela permite encerrar a sessão. A sessão não sobrevive a reinícios
do servidor. A autenticação não protege automaticamente os demais endpoints.
O frontend envia o cookie usando `withCredentials`. Em produção, use HTTPS e
configure `SESSION_COOKIE_SECURE=true`.
