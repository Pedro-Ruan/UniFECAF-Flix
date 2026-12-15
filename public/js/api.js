// As rotas usam o mesmo endereço que serviu a página.
const base = '/v1/controle-filmes';

export async function consultar(caminho, signal) {
  // fetch envia a requisição. await espera a resposta antes de seguir.
  const resposta = await fetch(base + caminho, { signal });
  if (!resposta.ok) {
    const erro = new Error('Falha na consulta.');
    erro.status = resposta.status;
    throw erro;
  }
  // Converte o JSON recebido em dados que o JavaScript consegue usar.
  return resposta.json();
}
