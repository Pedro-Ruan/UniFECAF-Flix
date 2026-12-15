const generos = ['aventura', 'drama', 'ficcao-cientifica'];

function createFilmeController(filmeModel) {
  // O Express 5 encaminha erros das funções async para o middleware de erros.
  // A listagem só precisa consultar o model e montar o JSON.
  async function listarTodos(_req, res) {
    const filmes = await filmeModel.listarTodos();
    return res.status(200).json({ quantidade: filmes.length, filmes });
  }

  async function buscarPorId(req, res) {
    // O valor depois de /filme/ chega como texto, mesmo quando é um número.
    const idTexto = req.params.id;
    const id = Number(idTexto);
    const temSoDigitos = /^\d+$/.test(idTexto);
    if (!temSoDigitos || !Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'O ID deve ser um número inteiro positivo.' });
    }

    // Um ID bem formado ainda pode não existir no catálogo.
    const filme = await filmeModel.buscarPorId(id);
    if (!filme) {
      return res.status(404).json({ erro: 'Filme não encontrado.' });
    }

    return res.status(200).json({ filme });
  }

  async function filtrar(req, res) {
    // req.query guarda os parâmetros que aparecem depois de ? na URL.
    const nome = req.query.nome;
    let termo = '';
    if (typeof nome === 'string') {
      termo = nome.trim();
    }
    const genero = req.query.genero;

    if (genero !== undefined && !generos.includes(genero)) {
      return res.status(400).json({ erro: 'Use aventura, drama ou ficcao-cientifica no parâmetro "genero".' });
    }

    // Gênero pode ser usado sozinho. Se nome foi enviado, ele precisa ter texto.
    const nomeInvalido = nome !== undefined && !termo;
    const semFiltros = !termo && !genero;
    if (nomeInvalido || semFiltros) {
      return res.status(400).json({
        erro: 'Informe o parâmetro de consulta "nome" com um valor não vazio.'
      });
    }

    // Uma pesquisa válida pode devolver zero registros e continuar sendo um 200.
    const filmes = await filmeModel.filtrarPorNomeOuSinopse(termo, genero);
    return res.status(200).json({ termo, quantidade: filmes.length, filmes });
  }

  return { listarTodos, buscarPorId, filtrar };
}

module.exports = { createFilmeController };
