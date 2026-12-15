# Banco de dados do projeto

O [script unifecaf_flix.sql](unifecaf_flix.sql) cria o banco, a tabela `filmes` e três filmes fictícios. Reexecutá-lo preserva as linhas existentes nos IDs de exemplo. Use um banco local do projeto e siga a configuração descrita no [README](../README.md).

## Roteiro de validação

- Execute `SELECT id, nome, sinopse FROM unifecaf_flix.filmes ORDER BY id;` no Workbench. Em um banco novo, devem aparecer três filmes.
- Rode a coleção Postman com a API em execução. Ela cobre listagem, ID existente e inexistente, filtro por título completo e parcial, filtro pela sinopse e entradas inválidas.
- Para testar indisponibilidade sem desligar seu servidor MySQL, inicie uma segunda instância da API em terminal separado com `$env:PORT='3001'; $env:DB_PORT='1'; npm start`. Nessa instância, `GET http://localhost:3001/health` deve retornar `200`, e `GET http://localhost:3001/v1/controle-filmes/filme` deve retornar `503 DATABASE_UNAVAILABLE`. Encerre com Ctrl+C e feche o terminal de teste.
