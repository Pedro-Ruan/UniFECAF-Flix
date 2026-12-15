const mysql = require('mysql2/promise');

let pool;

function getDatabasePool() {
  // Reaproveita o pool entre requisições e só o cria na primeira consulta.
  if (pool) return pool;

  // Esses dados são necessários para saber onde e com qual conta conectar.
  const requiredVariables = ['DB_HOST', 'DB_USER', 'DB_NAME'];
  const missingVariables = requiredVariables.filter((name) => !process.env[name]);

  if (missingVariables.length > 0) {
    const error = new Error(
      `Banco de dados não configurado. Variáveis ausentes: ${missingVariables.join(', ')}.`
    );
    error.code = 'DATABASE_NOT_CONFIGURED';
    throw error;
  }

  const host = process.env.DB_HOST;
  const servidorLocal = ['localhost', '127.0.0.1', '::1'].includes(host);

  pool = mysql.createPool({
    host,
    // Permite obter a chave de autenticação apenas do MySQL desta máquina.
    allowPublicKeyRetrieval: servidorLocal,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    queueLimit: 0
  });

  return pool;
}

module.exports = { getDatabasePool };
