const express = require('express');
const path = require('node:path');
const cors = require('cors');
const bodyParser = require('body-parser');
const defaultFilmeModel = require('./models/filmeModel');
const { createFilmeRouter } = require('./routes/filmeRoutes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

function createApp({ filmeModel = defaultFilmeModel } = {}) {
  // Os testes podem passar um model de exemplo. No uso normal vale o model MySQL.
  const app = express();

  // Opções gerais que valem para as requisições que chegam à aplicação.
  app.disable('x-powered-by');
  app.use(cors());
  app.use(bodyParser.json());

  // A saúde da API mede o Express. O banco só é consultado nas rotas de filmes.
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', servico: 'UniFECAF Flix API' });
  });

  // As rotas de filmes compartilham este começo de endereço.
  app.use('/v1/controle-filmes', createFilmeRouter(filmeModel));
  // HTML, CSS e JavaScript ficam no mesmo endereço da API.
  const pastaPublica = path.join(__dirname, '..', 'public');
  app.use(express.static(pastaPublica));

  // Esses tratamentos ficam por último, depois das rotas e dos arquivos estáticos.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
