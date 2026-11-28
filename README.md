# lexi

## LEXI-007 — Entrada de texto livre

A Biblioteca permite digitar ou colar um texto, salvá-lo no MySQL e reabri-lo
no Leitor. A API Java preserva o conteúdo original, incluindo espaços, acentos
e quebras de linha.

Implementado nesta branch:

- Área de texto com contador e limite de 50.000 caracteres.
- Título opcional; se não informado, usa o início do texto (até 80 caracteres).
- Botão **Salvar e abrir no Leitor**, validações e mensagens de falha.
- Persistência em `documento`, com `formato_original = 'DIGITADO'`, usando
  `Connection`, `PreparedStatement`, `ResultSet` e transação JDBC com SQL explícito.
  A categoria “Textos livres” é criada automaticamente se ainda não existir.
- Listagem dos textos salvos na Biblioteca e consulta pelo ID no Leitor.
- Exibição no Leitor preservando o conteúdo original e tratando HTML como texto.
- CORS para `http://localhost:5173` e `http://127.0.0.1:5173`.
  Outras origens podem ser configuradas em `app.frontend-origins`.

### Banco de dados e execução no PowerShell

O MySQL precisa estar em execução. Caso ainda não tenha as tabelas, execute
`database/lexi_create_tables.sql` no MySQL Workbench. Não é necessária alteração
estrutural para esta funcionalidade; não apague suas tabelas existentes.

Em um terminal na pasta `backend`, configure a senha local sem colocá-la no
histórico do terminal nem no repositório:

```powershell
$env:DB_USERNAME = 'root'
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new('', (Read-Host 'Senha do MySQL' -AsSecureString)).Password
.\mvnw.cmd spring-boot:run
```

Por padrão, a conexão usa `jdbc:mysql://localhost:3306/lexi_db`. Se necessário,
configure também `DB_URL` e ajuste `DB_USERNAME` para seu usuário local.
Se já havia um backend em execução, encerre-o com `Ctrl+C` antes de reiniciar.
O comando antigo que excluía `DataSourceAutoConfiguration` não deve mais ser usado:
a gravação e a Biblioteca agora dependem do banco.

A inicialização do ORM legado foi desativada para este fluxo usar apenas JDBC.
As classes JPA preexistentes de `develop` não foram refatoradas nesta branch;
essa integração deve ser coordenada com as demais tarefas, sem aplicar o stash da LEXI-005.

Em outro terminal, na pasta `frontend`:

```powershell
npm ci
npm run dev
```

Abra `http://localhost:5173/biblioteca`. O front-end utiliza
`http://localhost:8080/api` por padrão; `VITE_API_URL` permite alterar esse endereço.

1. Clique em **Salvar e abrir no Leitor** sem digitar: deve aparecer a mensagem de texto vazio.
2. Informe um título e texto com acentos, espaços e parágrafos; envie. O Leitor
   deve exibir o original e o endereço terá `/leitor?id=...`.
3. Recarregue o Leitor: o conteúdo deve ser recuperado do banco.
4. Volte à Biblioteca: o título deve aparecer em **Textos salvos**. Clique nele
   para reabrir. Feche/reabra a página e reinicie a API para conferir persistência.
5. Confira o contador e o limite de 50.000 caracteres.
6. Pare a API e tente enviar outro texto: deve aparecer uma mensagem de falha,
   sem apagar o conteúdo digitado. Em caso de timeout, recarregue a Biblioteca
   antes de repetir para conferir se o primeiro envio já foi salvo.
7. Abra `/leitor` sem ID: deve aparecer a orientação para selecionar um texto.

Para conferir no MySQL Workbench:

```sql
USE lexi_db;
SELECT id_documento, titulo, conteudo_textual, formato_original, data_adicao
FROM documento
WHERE id_usuario IS NULL AND formato_original = 'DIGITADO'
ORDER BY data_adicao DESC, id_documento DESC;
```

### Contrato HTTP

- `POST /api/textos`: recebe `{"titulo":"Minha leitura","texto":"Conteúdo original"}`.
  Após o commit da transação, retorna **201 Created**, cabeçalho `Location` e
  `{id, titulo, texto, dataAdicao}`. `titulo` pode ser omitido. Entrada inválida: 400.
- `GET /api/textos`: lista `{id, titulo, dataAdicao}`, sem carregar o conteúdo integral.
- `GET /api/textos/{id}`: retorna `{id, titulo, texto, dataAdicao}` ou 404.
- Falha de acesso ao banco retorna 503 com mensagem genérica, sem expor SQL ou senha.

Como autenticação ainda não foi integrada nesta branch, os documentos criados
ficam com `id_usuario = NULL`. A lista e a busca incluem apenas textos digitados
sem usuário associado. Esta é uma Biblioteca compartilhada de demonstração local,
não uma Biblioteca privada por conta. O vínculo com o usuário autenticado deve
ser feito na integração com login; não se deve receber um ID de usuário arbitrário
do navegador como identificação da conta.

### Relação com os diagramas do projeto

O fluxo segue entrada de conteúdo → controlador → `TextoRepository` → Leitor.
O modelo de classes prevê persistência em `DocumentoControl.criarTexto` e
`TextoRepository.salvar`; nesta implementação REST o controlador é `TextoController`.
Os IDs usam `BIGINT` conforme o SQL oficial, embora o diagrama conceitual use UUID.
O banco atual armazena texto digitado na tabela `documento` com formato `DIGITADO`.

Há uma divergência nos documentos fornecidos: a descrição textual do UC04 no
diagrama de sequência fala em armazenamento temporário, enquanto o diagrama de
classes prevê persistência. Nesta branch seguimos a solicitação explícita de
guardar o texto digitado e mantê-lo disponível na Biblioteca. A regra sobre
arquivos enviados e seu descarte não foi implementada nem alterada aqui.

### Verificações da branch

Na pasta `backend`:

```powershell
.\mvnw.cmd -B -ntp test
```

Na pasta `frontend`:

```powershell
npm run lint
npm run build
```

Validação realizada: 26 testes passaram (20 de API, 5 de persistência JDBC e
1 de inicialização), assim como lint e build. Os testes JDBC usam H2 em modo
MySQL com o DDL de tabelas do script oficial, sem acessar seus dados locais.
O fluxo no navegador foi conferido em banco H2 isolado em arquivo: salvar,
recarregar o Leitor, listar na Biblioteca e reabrir após reiniciar a API.
H2 não substitui a verificação no MySQL: a execução com o MySQL local depende
das credenciais configuradas pelo colaborador e ainda precisa ser conferida.
