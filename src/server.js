// Carrega as configurações locais antes de iniciar o servidor.
require('dotenv').config();
const { createApp } = require('./app');

// PORT vem do .env. Se o valor não foi informado, usamos a porta 3000.
const port = Number(process.env.PORT || 3000);
const app = createApp();

// A partir daqui o Express fica esperando acessos do navegador ou do Postman.
app.listen(port, () => {
  console.log(`UniFECAF Flix API disponível em http://localhost:${port}`);
});
