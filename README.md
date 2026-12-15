# UniFECAF Flix API

API REST acadêmica em Node.js e Express para consulta de filmes, organizada em MVC. O catálogo é consultado no MySQL e o projeto inclui um script próprio com três filmes fictícios.

## Tecnologias

- Node.js e Express
- CORS e body-parser
- MySQL por meio do driver `mysql2`
- dotenv para configuração local
- Node Test Runner e Supertest para testes HTTP isolados

O `mysql2` foi escolhido por fornecer API assíncrona com Promises e consultas parametrizadas, sem exigir um ORM.

## Instalação e execução

Requisitos incluem Node.js 20 ou superior, npm e MySQL 8.0 ou superior.

1. No **MySQL Workbench**, conecte-se ao servidor local. Use **File → Open SQL Script** para abrir [database/unifecaf_flix.sql](database/unifecaf_flix.sql) e execute o script inteiro pelo ícone de raio.
2. No PowerShell, na pasta do projeto, rode `npm ci`. Se ainda não tiver um `.env`, use `Copy-Item .env.example .env`.
3. No `.env`, preencha `DB_USER` e `DB_PASSWORD` com seu usuário e senha do MySQL. Confira `DB_HOST`, `DB_PORT` e `DB_NAME=unifecaf_flix`.
4. Rode `npm start`.

Para desenvolvimento com reinício automático:

```bash
npm run dev
```

A configuração usa `PORT=3000` por padrão. Não publique o arquivo `.env`.

## Catálogo no navegador

Abra `http://localhost:3000/` para usar o catálogo web. O Express serve o HTML, o CSS e o JavaScript da pasta `public/`. A página chama a API no mesmo endereço.

1. Com o MySQL configurado e `npm start` em execução, a página inicial deve exibir os três filmes de exemplo.
2. Busque por `oceano`. O resultado deve incluir **Horizonte Azul**, pois a palavra aparece na sinopse.
3. Clique em **Ver detalhes** para consultar o filme pelo ID e ler a sinopse. Feche o diálogo e clique em **Limpar** para voltar ao catálogo.
4. Busque por `termo-inexistente-123`. A página deve mostrar **Nenhum filme encontrado**.
5. Com `oceano` no campo, escolha **Aventura** e confira **Horizonte Azul**. Escolha **Drama** e confira o estado vazio. Limpe a busca e selecione **Drama** para ver **Silêncio de Outubro**.

Se já tinha criado o banco antes do filtro por gênero, execute novamente `database/unifecaf_flix.sql` no Workbench. O script acrescenta a coluna e classifica os filmes de exemplo que ainda estiverem sem gênero.

### Onde fica cada parte

- `public/index.html` define o painel, o destaque, a busca e a janela da sinopse.
- `public/css/` cuida do visual e da adaptação para celular.
- `public/js/` separa as requisições HTTP, a montagem dos cartões e o comportamento da página.
- `public/img/` guarda as artes ilustrativas. Títulos, sinopses e resultados vêm do MySQL.
- `src/routes/`, `src/controllers/` e `src/models/` cuidam das rotas, das respostas HTTP e das consultas.

## Endpoints

Na rota de filtro, `genero` aceita `aventura`, `drama` ou `ficcao-cientifica`. Use apenas `genero` para listar a categoria ou combine com `nome` para restringir a busca. Exemplo: `/v1/controle-filmes/filtro/filme?nome=oceano&genero=aventura`.

| Método | Rota | Resultado atual |
|---|---|---|
| GET | `/health` | Confirma que o servidor está ativo (`200`) |
| GET | `/v1/controle-filmes/filme` | Lista os filmes cadastrados |
| GET | `/v1/controle-filmes/filme/:id` | Retorna o filme ou HTTP 404 |
| GET | `/v1/controle-filmes/filtro/filme?nome=xxx` | Valida e pesquisa nome/sinopse |

Exemplos:

```text
GET http://localhost:3000/health
GET http://localhost:3000/v1/controle-filmes/filme/1
GET http://localhost:3000/v1/controle-filmes/filtro/filme?nome=oceano
```

Se o banco estiver indisponível, as consultas retornam `503 DATABASE_UNAVAILABLE`. A rota `/health` verifica somente o servidor HTTP.

## Testes

```bash
npm test
```

Os testes HTTP usam uma camada de dados falsa somente dentro de `tests/`, verificando rotas, validações, status e tratamento de indisponibilidade sem substituir o MySQL na implementação real. A coleção importável está em `postman/`.

Consulte [docs/documentacao.md](docs/documentacao.md) para a explicação técnica e [docs/roteiro-pitch.md](docs/roteiro-pitch.md) para o vídeo.

### Verificações no Postman

1. Rode `npm start` e deixe o terminal aberto.
2. Importe [a coleção atualizada](postman/UniFECAF-Flix.postman_collection.json). Se já houver uma cópia importada, selecione a versão nova para os testes.
3. Para conferir uma requisição, clique em **Send** e abra **Test Results**. Para conferir todas, abra o menu da coleção, selecione **Run collection** e execute uma iteração.

A coleção atual espera **28 verificações aprovadas em 14 requisições** com o catálogo inicial. A listagem, o ID 1 e os filtros por título ou por `oceano` devem mostrar **Horizonte Azul**. O ID inexistente retorna `404`, os parâmetros inválidos retornam `400` e a busca sem correspondência retorna `200` com lista vazia.

Se o servidor HTTP usar outra porta, ajuste a variável `baseUrl` na coleção.

## Conferência antes da entrega

- Inclua [a parte teórica](docs/documentacao.md) e confirme que os trechos de código correspondem à versão entregue.
- Salve os prints reais do Postman. Mostre a URL, o status e o corpo para listagem, busca por ID e filtro. Inclua o resumo das verificações da coleção.
- Compacte uma única pasta com código, script SQL, `package-lock.json`, `.env.example`, documentação e coleção. Exclua `.env` e `node_modules`.
- Grave o vídeo de até quatro minutos seguindo [o roteiro](docs/roteiro-pitch.md). Publique no YouTube, confirme que o avaliador consegue abrir o link e envie o link junto com a entrega.
