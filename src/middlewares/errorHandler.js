// Chegamos aqui quando nenhuma rota ou arquivo correspondeu ao endereço.
function notFoundHandler(req, res) {
  return res.status(404).json({ erro: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
}

// Estes erros indicam que a aplicação não conseguiu usar o banco.
const databaseUnavailableCodes = new Set([
  'DATABASE_NOT_CONFIGURED', 'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT',
  'ENOTFOUND', 'EHOSTUNREACH', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE', 'ER_CON_COUNT_ERROR',
  'PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED'
]);

function errorHandler(error, _req, res, _next) {
  let status = error.status;
  if (!status) {
    status = databaseUnavailableCodes.has(error.code) ? 503 : 500;
  }
  const codigo = error.code || 'INTERNAL_ERROR';

  if (status >= 500) {
    // Registra o código para diagnóstico sem devolver detalhes da conexão.
    console.error(`[${codigo}]`);
  }

  if (status === 503) {
    return res.status(503).json({
      erro: 'Banco de dados indisponível.',
      codigo: 'DATABASE_UNAVAILABLE'
    });
  }

  return res.status(status).json({
    erro: status === 500 ? 'Erro interno do servidor.' : error.message,
    codigo
  });
}

module.exports = { notFoundHandler, errorHandler };
