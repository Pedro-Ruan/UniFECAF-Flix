const { getDatabasePool } = require('../config/database');

// Todas as rotas devolvem os mesmos campos do filme.
const selectFilmes = 'SELECT id, nome, sinopse, genero FROM filmes';

async function listarTodos() {
  // ORDER BY mantém a ordem dos filmes pelo identificador.
  const sql = `${selectFilmes} ORDER BY id`;
  const [filmes] = await getDatabasePool().execute(sql);
  return filmes;
}

async function buscarPorId(id) {
  // O driver envia o ID como parâmetro, separado do texto da consulta.
  const sql = `${selectFilmes} WHERE id = ?`;
  const [filmes] = await getDatabasePool().execute(sql, [id]);
  // A consulta devolve uma lista. Pegamos o primeiro filme ou null se ela estiver vazia.
  return filmes[0] ?? null;
}

async function filtrarPorNomeOuSinopse(termo, genero) {
  // Uma lista guarda as condições SQL. A outra guarda os valores de cada ?.
  const filtros = [];
  const valores = [];

  if (termo) {
    // Escapa os curingas digitados. Os dois % de fora permitem a busca por trecho.
    const termoLiteral = termo.replace(/[!%_]/g, caractere => '!' + caractere);
    const trecho = '%' + termoLiteral + '%';
    // Os parênteses fazem o gênero valer para título e sinopse.
    filtros.push(`(nome COLLATE utf8mb4_0900_ai_ci LIKE CONVERT(? USING utf8mb4) ESCAPE '!'
       OR sinopse COLLATE utf8mb4_0900_ai_ci LIKE CONVERT(? USING utf8mb4) ESCAPE '!')`);
    valores.push(trecho, trecho);
  }

  if (genero) {
    // O gênero precisa ser igual ao valor armazenado na coluna.
    filtros.push('genero = ?');
    valores.push(genero);
  }

  const sql = `${selectFilmes} WHERE ${filtros.join(' AND ')} ORDER BY id`;
  const [filmes] = await getDatabasePool().execute(sql, valores);
  return filmes;
}

module.exports = { listarTodos, buscarPorId, filtrarPorNomeOuSinopse };
