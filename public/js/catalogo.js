import { consultar } from './api.js';
import { criarCard, aplicarArte } from './cartoes.js';

// Busca no HTML os elementos que a página vai preencher ou escutar.
const busca = document.querySelector('#busca');
const generos = document.querySelector('#generos');
const termo = document.querySelector('#termo');
const limpar = document.querySelector('#limpar');
const repetir = document.querySelector('#repetir');
const resultado = document.querySelector('#resultado');
const status = document.querySelector('#status');
const lista = document.querySelector('#filmes');
const detalhes = document.querySelector('#detalhes');
const titulo = document.querySelector('#filme-titulo');
const sinopse = document.querySelector('#filme-sinopse');
const destaque = document.querySelector('#destaque');
const destaqueTitulo = document.querySelector('#destaque-titulo');
const destaqueSinopse = document.querySelector('#destaque-sinopse');
const destaqueBotao = document.querySelector('#destaque-botao');

// Guarda o destaque, os filtros da última busca e as consultas em andamento.
let filmeDestaque;
let buscaAtual = { texto: '', genero: '' };
let consultaAtual;
let consultaDetalhes;

// O destaque é preenchido com o primeiro filme retornado pela listagem.
function mostrarDestaque(filme) {
  filmeDestaque = filme;
  destaque.hidden = !filme;
  if (!filme) {
    return;
  }
  destaqueTitulo.textContent = filme.nome;
  destaqueSinopse.textContent = filme.sinopse;
  aplicarArte(destaque, filme);
}

// Monta a URL conforme os filtros escolhidos. Sem filtros, pede a lista completa.
function montarCaminho(texto, genero) {
  if (!texto && !genero) {
    return '/filme';
  }

  const parametros = new URLSearchParams();
  if (texto) parametros.set('nome', texto);
  if (genero) parametros.set('genero', genero);
  return '/filtro/filme?' + parametros.toString();
}

async function carregarFilmes(texto = '', genero = '') {
  // Cancela a busca anterior se o usuário enviar outra em seguida.
  consultaAtual?.abort();
  mostrarDestaque(null);
  const consulta = new AbortController();
  consultaAtual = consulta;

  // Prepara a página antes de pedir os filmes: limpa os cards e mostra o aviso.
  buscaAtual = { texto, genero };
  limpar.hidden = !texto && !genero;
  repetir.hidden = true;
  resultado.textContent = texto ? `Resultados para “${texto}”` : 'Todos os filmes';
  if (genero) {
    const rotulo = generos.querySelector('input:checked').nextElementSibling.textContent;
    resultado.textContent = texto ? `${resultado.textContent} em ${rotulo}` : rotulo;
  }
  lista.replaceChildren();
  status.textContent = 'Carregando filmes…';
  const caminho = montarCaminho(texto, genero);

  try {
    const { filmes } = await consultar(caminho, consulta.signal);
    // Uma resposta antiga não deve apagar o resultado de uma pesquisa mais nova.
    if (consulta.signal.aborted) return;
    const cartoes = filmes.map(filme => criarCard(filme, abrirDetalhes));
    lista.replaceChildren(...cartoes);
    if (!texto && !genero) mostrarDestaque(filmes[0]);
    const quantidade = filmes.length;
    if (quantidade === 0) {
      status.textContent = 'Nenhum filme encontrado.';
    } else {
      const rotulo = quantidade === 1 ? 'filme' : 'filmes';
      status.textContent = `${quantidade} ${rotulo}`;
    }
  } catch (erro) {
    if (consulta.signal.aborted) return;
    status.textContent = erro.status === 503
      ? 'O catálogo está temporariamente indisponível.'
      : 'Não foi possível carregar os filmes.';
    repetir.hidden = false;
  }
}

// A rota por ID traz os dados mostrados na janela de detalhes.
async function abrirDetalhes(filmeSelecionado) {
  consultaDetalhes?.abort();
  const consulta = new AbortController();
  consultaDetalhes = consulta;
  titulo.textContent = filmeSelecionado.nome;
  sinopse.textContent = 'Carregando sinopse…';
  detalhes.showModal();
  try {
    const caminho = '/filme/' + encodeURIComponent(filmeSelecionado.id);
    const { filme } = await consultar(caminho, consulta.signal);
    if (consulta.signal.aborted) return;
    titulo.textContent = filme.nome;
    sinopse.textContent = filme.sinopse;
  } catch (erro) {
    if (consulta.signal.aborted) return;
    sinopse.textContent = erro.status === 404 ? 'Filme não encontrado.' : 'Não foi possível carregar a sinopse.';
  }
}

destaqueBotao.addEventListener('click', () => {
  if (filmeDestaque) abrirDetalhes(filmeDestaque);
});

function aplicarFiltros() {
  const genero = generos.querySelector('input:checked').value;
  carregarFilmes(termo.value.trim(), genero);
}

// Eventos do formulário: buscar, trocar gênero, limpar e repetir.
busca.addEventListener('submit', event => {
  // O formulário será enviado pelo JavaScript, sem recarregar a página.
  event.preventDefault();
  aplicarFiltros();
});
generos.addEventListener('change', aplicarFiltros);
limpar.addEventListener('click', () => {
  busca.reset();
  termo.focus();
  carregarFilmes();
});
repetir.addEventListener('click', () => carregarFilmes(buscaAtual.texto, buscaAtual.genero));
detalhes.addEventListener('close', () => {
  if (!detalhes.open) consultaDetalhes?.abort();
});
// Quando a página abre, lista os filmes antes de o usuário pesquisar.
carregarFilmes();
