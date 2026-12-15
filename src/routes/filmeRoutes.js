const express = require('express');
const { createFilmeController } = require('../controllers/filmeController');

function createFilmeRouter(filmeModel) {
  const router = express.Router();
  const controller = createFilmeController(filmeModel);

  // O prefixo /v1/controle-filmes é definido em app.js.
  router.get('/filme', controller.listarTodos);
  router.get('/filme/:id', controller.buscarPorId);
  router.get('/filtro/filme', controller.filtrar);

  return router;
}

module.exports = { createFilmeRouter };
