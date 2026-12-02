// ============================================================
//  Contador de uso por categoria e modelo.
//  Fica em memória: zera quando o servidor reinicia.
// ============================================================

// "conversa" e "roteiro" usam os campos do /chat/completions.
// "imagem" usa os campos do /images/* (só modelos GPT Image).
// "voz_backend" usa os campos do response.completed aninhado do GPT-Live.
const CAMPOS = {
  conversa: { entrada: 'prompt_tokens', saida: 'completion_tokens' },
  roteiro: { entrada: 'prompt_tokens', saida: 'completion_tokens' },
  imagem: { entrada: 'input_tokens', saida: 'output_tokens' },
  voz_backend: { entrada: 'input_tokens', saida: 'output_tokens' },
};

// A voz (gpt-live-1) é cobrada por duração, não por tokens.
// Ela é tratada em separado pela função registrarVozSegundos().
const acumulado = {
  conversa: {},
  roteiro: {},
  imagem: {},
  voz: {},
  voz_backend: {},
};

function numero(v) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

// Soma um número em "total[key]" (cria se não existir)
function somar(onde, key, valor) {
  const n = numero(valor);
  if (n > 0) onde[key] = (onde[key] || 0) + n;
}

export function registrar(categoria, modelo, uso) {
  const alvo = acumulado[categoria];
  if (!alvo) return;
  const campos = CAMPOS[categoria];
  const u = uso || {};

  alvo.modelo = alvo.modelo || modelo;
  alvo.chamadas = (alvo.chamadas || 0) + 1;

  const entrada = numero(u[campos.entrada]);
  const saida = numero(u[campos.saida]);
  somar(alvo, 'entrada', entrada);
  somar(alvo, 'saida', saida);
  somar(alvo, 'total', u.total_tokens ?? entrada + saida);

  // Detalhes por modalidade (imagem e texto)
  const detalhes = u.input_token_details || u.input_tokens_details || {};
  somar(alvo, 'entrada_texto', detalhes.text_tokens);
  somar(alvo, 'entrada_imagem', detalhes.image_tokens);
  somar(alvo, 'entrada_audio', detalhes.audio_tokens);

  const saidaDetalhes = u.output_token_details || u.output_tokens_details || {};
  somar(alvo, 'saida_texto', saidaDetalhes.text_tokens);
  somar(alvo, 'saida_audio', saidaDetalhes.audio_tokens);
  somar(alvo, 'saida_imagem', saidaDetalhes.image_tokens);

  console.log(
    `[uso] ${categoria}${modelo ? ` (${modelo})` : ''}: ` +
      `entrada=${entrada} saída=${saida} total=${entrada + saida}`
  );
}

// A duração da voz chega acumulada DENTRO de cada sessão (running total).
// O navegador envia o total final UMA vez por sessão (no session.closed).
// Aqui somamos os totais de cada sessão para obter o custo global.
export function registrarVozSegundos(segundos, modelo) {
  const alvo = acumulado.voz;
  alvo.modelo = alvo.modelo || modelo;
  alvo.chamadas = (alvo.chamadas || 0) + 1;
  alvo.segundos = (alvo.segundos || 0) + numero(segundos);
}

export function relatorio() {
  const total = { entrada: 0, saida: 0, total: 0 };
  const resultado = {};

  for (const [categoria, dados] of Object.entries(acumulado)) {
    if (!dados.chamadas) continue;
    resultado[categoria] = { ...dados };
    total.entrada += dados.entrada || 0;
    total.saida += dados.saida || 0;
    total.total += dados.total || 0;
  }

  return { ...resultado, total };
}
