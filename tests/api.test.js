const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../src/app');

let fakeModel;
let app;

beforeEach(() => {
  // Cada cenário fornece só os dados que precisa, sem conectar ao MySQL.
  fakeModel = {
    listarTodos: async () => [],
    buscarPorId: async () => null,
    filtrarPorNomeOuSinopse: async () => []
  };
  app = createApp({ filmeModel: fakeModel });
});

test('GET /health informa que a API está ativa', async () => {
  const response = await request(app).get('/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'ok');
});

test('GET por ID rejeita ID inválido', async () => {
  const response = await request(app).get('/v1/controle-filmes/filme/abc');
  assert.equal(response.status, 400);
  await request(app).get('/v1/controle-filmes/filme/1e2').expect(400);
});

test('GET por ID retorna 404 quando o repositório não encontra o filme', async () => {
  const response = await request(app).get('/v1/controle-filmes/filme/99');
  assert.equal(response.status, 404);
});

test('filtro rejeita parâmetro ausente ou vazio', async () => {
  const absent = await request(app).get('/v1/controle-filmes/filtro/filme');
  const empty = await request(app).get('/v1/controle-filmes/filtro/filme?nome=');
  assert.equal(absent.status, 400);
  assert.equal(empty.status, 400);
});

test('filtro normaliza o termo e devolve lista vazia sem inventar resultados', async () => {
  let receivedTerm;
  fakeModel.filtrarPorNomeOuSinopse = async (term) => {
    receivedTerm = term;
    return [];
  };
  app = createApp({ filmeModel: fakeModel });

  const response = await request(app)
    .get('/v1/controle-filmes/filtro/filme')
    .query({ nome: '  espaço  ' });

  assert.equal(response.status, 200);
  assert.equal(receivedTerm, 'espaço');
  assert.equal(response.body.quantidade, 0);
});

test('listagem retorna os filmes entregues pelo model', async () => {
  const filmes = [{ id: 1, nome: 'Filme de teste' }, { id: 2, nome: 'Outro filme' }];
  fakeModel.listarTodos = async () => filmes;

  const response = await request(app).get('/v1/controle-filmes/filme');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { quantidade: 2, filmes });
});

test('busca encaminha o ID numérico ao model e retorna o filme encontrado', async () => {
  const filme = { id: 1, nome: 'Filme de teste' };
  let idRecebido;
  fakeModel.buscarPorId = async (id) => {
    idRecebido = id;
    return filme;
  };

  const response = await request(app).get('/v1/controle-filmes/filme/1');
  assert.equal(idRecebido, 1);
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { filme });
});

test('filtro retorna o termo e os resultados entregues pelo model', async () => {
  const filmes = [{ id: 1, nome: 'Filme de teste' }];
  fakeModel.filtrarPorNomeOuSinopse = async (termo) => termo === 'teste' ? filmes : [];

  const response = await request(app).get('/v1/controle-filmes/filtro/filme?nome=teste');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { termo: 'teste', quantidade: 1, filmes });
});

test('falha de conexão retorna 503 sem divulgar detalhes internos', async () => {
  async function desconectado() {
    throw Object.assign(new Error('Detalhe interno da conexão'), { code: 'ECONNREFUSED' });
  }
  const appSemBanco = createApp({ filmeModel: {
    listarTodos: desconectado,
    buscarPorId: desconectado,
    filtrarPorNomeOuSinopse: desconectado
  } });
  const rotas = [
    '/v1/controle-filmes/filme',
    '/v1/controle-filmes/filme/1',
    '/v1/controle-filmes/filtro/filme?nome=teste'
  ];
  for (const rota of rotas) {
    const response = await request(appSemBanco).get(rota);
    assert.equal(response.status, 503, rota);
    assert.deepEqual(response.body, {
      erro: 'Banco de dados indisponível.',
      codigo: 'DATABASE_UNAVAILABLE'
    }, rota);
  }
  await request(appSemBanco).get('/health').expect(200);
});

test('filtro aceita gênero sozinho ou combinado com o texto', async () => {
  const chamadas = [];
  fakeModel.filtrarPorNomeOuSinopse = async (termo, genero) => {
    chamadas.push([termo, genero]);
    return [];
  };
  const rota = '/v1/controle-filmes/filtro/filme';
  await request(app).get(rota).query({ genero: 'drama' }).expect(200);
  await request(app).get(rota).query({ nome: 'oceano', genero: 'aventura' }).expect(200);
  assert.deepEqual(chamadas, [['', 'drama'], ['oceano', 'aventura']]);
});

test('filtro rejeita gênero desconhecido, vazio ou repetido', async () => {
  const rota = '/v1/controle-filmes/filtro/filme';
  for (const query of ['genero=comedia', 'genero=', 'genero=drama&genero=aventura']) {
    await request(app).get(rota + '?' + query).expect(400);
  }
});
