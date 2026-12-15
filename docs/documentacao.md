# Documentação técnica — UniFECAF Flix

## 1. Introdução e objetivo

A UniFECAF Flix API disponibiliza uma interface REST para listar filmes, localizar um filme pelo ID e pesquisar por nome ou conteúdo da sinopse. O projeto prioriza código simples, responsabilidades separadas e respostas HTTP previsíveis.

## 2. Arquitetura MVC

- **Routes:** relacionam URL e método HTTP ao controller.
- **Controllers:** validam a entrada, chamam o model e constroem a resposta.
- **Models:** concentram o acesso aos dados.
- **Config:** prepara a conexão MySQL por variáveis de ambiente.
- **Middlewares:** tratam rotas inexistentes e erros em um único local.

Exemplo real do registro de rotas:

```js
router.get('/filme', controller.listarTodos);
router.get('/filme/:id', controller.buscarPorId);
router.get('/filtro/filme', controller.filtrar);
```

O controller recebe o model como dependência. Isso permite testar o comportamento HTTP sem banco e usar o MySQL na execução normal.

## 3. REST, endpoints e parâmetros

Todos os recursos obrigatórios usam `GET`, pois realizam somente leitura.

| Endpoint | Parâmetro | Respostas previstas |
|---|---|---|
| `/health` | nenhum | `200` |
| `/v1/controle-filmes/filme` | nenhum | `200`, `503` ou `500` |
| `/v1/controle-filmes/filme/:id` | inteiro positivo na URL | `200`, `400`, `404`, `503` ou `500` |
| `/v1/controle-filmes/filtro/filme?nome=xxx` | texto não vazio | `200`, `400`, `503` ou `500` |

Uma pesquisa válida sem correspondências retorna `200` e uma lista vazia. Parâmetro ausente/vazio ou ID inválido retorna `400`. Um ID válido inexistente retorna `404`.

Trecho real da validação:

```js
const idTexto = req.params.id;
const id = Number(idTexto);
const temSoDigitos = /^\d+$/.test(idTexto);
if (!temSoDigitos || !Number.isSafeInteger(id) || id <= 0) {
  return res.status(400).json({ erro: 'O ID deve ser um número inteiro positivo.' });
}
```

## 4. Tecnologias e justificativas

Express fornece servidor e roteamento; CORS habilita consumo controlável por clientes web; body-parser interpreta JSON; dotenv separa configuração do código; mysql2 oferece conexão por Promises e consultas parametrizadas. O projeto usa SQL diretamente porque o catálogo tem uma tabela e três consultas.

## 5. Estrutura

```text
src/config       configuração MySQL
src/controllers validação e resposta HTTP
src/models      contrato de acesso aos filmes
src/routes      endpoints
src/middlewares erros centralizados
tests           testes isolados
postman         coleção de requisições
database        script de criação e dados de exemplo
docs            documentação e roteiro
```

## 6. MySQL

`src/config/database.js` cria um pool apenas quando ele for solicitado e exige as variáveis `DB_HOST`, `DB_USER` e `DB_NAME`. O servidor pode iniciar sem conexão, portanto `/health` continua útil.

O script `database/unifecaf_flix.sql` cria a tabela `filmes` com `id`, `nome` e `sinopse`. A busca por ID usa um parâmetro `?`. O filtro usa `LIKE` com um parâmetro e escapa os curingas digitados pelo usuário. A collation da consulta compara sem distinção de maiúsculas e acentos.

## 7. Validação, erros e segurança

O filtro também aceita `genero` sozinho ou junto de `nome`. O controller valida a categoria e o model combina as condições com `AND`. Os parênteses mantêm a busca por nome **ou** sinopse como uma única condição.

O projeto valida IDs e termos antes de acessar dados, centraliza erros, remove o cabeçalho `X-Powered-By`, mantém credenciais fora do repositório e usa consultas parametrizadas. Em produção também devem ser configuradas origens CORS específicas, usuário MySQL com privilégio mínimo, TLS, logs seguros e limites de requisição.

## 8. Testes realizados e limites

`npm test` usa um model simulado para conferir as respostas HTTP sem depender do MySQL. A coleção Postman testa a API conectada ao catálogo de exemplo.

## 9. Conclusão e aprendizados

O projeto demonstra separação MVC, rotas REST, validação, códigos HTTP, configuração por ambiente, tratamento de erros e testabilidade por injeção de dependência. O model concentra as consultas ao catálogo.
