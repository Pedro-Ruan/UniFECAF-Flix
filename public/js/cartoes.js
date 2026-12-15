// As artes são ilustrativas e ficam no front. O catálogo vem do banco.
const artes = {
  'Horizonte Azul': 'horizonte.png',
  'Silêncio de Outubro': 'outubro.png',
  'Estação Aurora': 'aurora.png'
};

export function aplicarArte(elemento, filme) {
  const arquivo = Object.hasOwn(artes, filme.nome) ? artes[filme.nome] : null;
  elemento.style.backgroundImage = arquivo ? `url("/img/${arquivo}")` : '';
}

export function criarCard(filme, abrirDetalhes) {
  // Cada filme vira um LI com capa, título e botão de detalhes.
  const item = document.createElement('li');
  item.className = 'card';
  const capa = document.createElement('div');
  capa.className = 'capa';
  aplicarArte(capa, filme);
  capa.setAttribute('aria-hidden', 'true');
  const conteudo = document.createElement('article');
  const nome = document.createElement('h3');
  // textContent coloca o nome como texto dentro do título.
  nome.textContent = filme.nome;
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'secundario';
  botao.textContent = 'Ver detalhes';
  botao.setAttribute('aria-label', `Ver detalhes de ${filme.nome}`);
  botao.addEventListener('click', () => abrirDetalhes(filme));
  conteudo.append(nome, botao);
  item.append(capa, conteudo);
  return item;
}
