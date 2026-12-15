CREATE DATABASE IF NOT EXISTS unifecaf_flix
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE unifecaf_flix;

CREATE TABLE IF NOT EXISTS filmes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(200) NOT NULL,
  sinopse TEXT NOT NULL,
  genero VARCHAR(40) DEFAULT NULL
);

-- Bancos que já existiam antes do filtro precisam ganhar a coluna uma única vez.
SET @adicionar_genero = (
  SELECT IF(COUNT(*) = 0,
    'ALTER TABLE filmes ADD COLUMN genero VARCHAR(40) DEFAULT NULL',
    'DO 0')
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'filmes' AND COLUMN_NAME = 'genero'
);
PREPARE migracao FROM @adicionar_genero;
EXECUTE migracao;
DEALLOCATE PREPARE migracao;

-- Catálogo fictício para a demonstração acadêmica.
INSERT INTO filmes (id, nome, sinopse, genero) VALUES
  (1, 'Horizonte Azul', 'Uma piloto atravessa o oceano em busca de uma ilha desaparecida.', 'aventura'),
  (2, 'Silêncio de Outubro', 'Uma fotógrafa encontra cartas antigas em uma estação abandonada.', 'drama'),
  (3, 'Estação Aurora', 'Uma engenheira tenta recuperar o sinal de um satélite.', 'ficcao-cientifica')
ON DUPLICATE KEY UPDATE id = filmes.id;

-- Preenche apenas o gênero dos exemplos antigos que ainda estão sem classificação.
UPDATE filmes SET genero = 'aventura' WHERE id = 1 AND nome = 'Horizonte Azul' AND genero IS NULL;
UPDATE filmes SET genero = 'drama' WHERE id = 2 AND nome = 'Silêncio de Outubro' AND genero IS NULL;
UPDATE filmes SET genero = 'ficcao-cientifica' WHERE id = 3 AND nome = 'Estação Aurora' AND genero IS NULL;
