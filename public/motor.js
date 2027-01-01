/**
 * BALCÃO: busca BM25 nas políticas da loja, com confiança medida e regra de passagem para uma pessoa.
 * Roda inteiro no navegador e sem modelo de linguagem: a resposta é o próprio trecho da política.
 * Loja, políticas e pedidos são fictícios.
 */
export const POLITICAS = [
  { id: 'troca', titulo: 'Trocas', texto: 'Você pode trocar um produto em até 30 dias depois da entrega. Ele precisa estar sem uso e na embalagem original.' },
  { id: 'arrependimento', titulo: 'Desistência', texto: 'Desistiu da compra? Você tem 7 dias após receber para devolver e pegar todo o dinheiro de volta, inclusive o frete.' },
  { id: 'estorno', titulo: 'Prazo do reembolso', texto: 'No Pix, o reembolso cai em até 2 dias úteis. No cartão de crédito, aparece em até duas faturas.' },
  { id: 'prazo', titulo: 'Prazo de entrega', texto: 'A entrega leva de 2 a 4 dias úteis nas capitais e de 5 a 9 dias úteis nas outras cidades.' },
  { id: 'frete', titulo: 'Frete grátis', texto: 'O frete é grátis em compras acima de R$ 249. Abaixo disso, o valor é calculado pelo CEP.' },
  { id: 'pagamento', titulo: 'Formas de pagamento', texto: 'Aceitamos Pix, boleto e cartão de crédito em até 6 parcelas sem juros.' },
  { id: 'garantia', titulo: 'Garantia', texto: 'Todo produto tem garantia de 12 meses contra defeito de fabricação. Desgaste pelo uso não está coberto.' },
  { id: 'quebrado', titulo: 'Produto quebrado na entrega', texto: 'Chegou quebrado? Mande uma foto em até 7 dias. Enviamos outro sem custo, e você não precisa devolver os cacos.' },
  { id: 'retirada', titulo: 'Retirada na loja', texto: 'A retirada na loja é gratuita e fica pronta em 1 dia útil. Leve um documento com foto.' },
  { id: 'endereco', titulo: 'Mudança de endereço', texto: 'Dá para mudar o endereço de entrega enquanto o pedido não foi despachado, na página do pedido.' },
  { id: 'nota', titulo: 'Nota fiscal', texto: 'A nota fiscal vai por e-mail no dia do envio. A segunda via fica na página do pedido.' },
  { id: 'ceramica', titulo: 'Cuidados com a cerâmica', texto: 'A cerâmica esmaltada pode ir ao micro-ondas e à lava-louças. Evite choque térmico: não leve da geladeira direto ao forno.' },
  { id: 'madeira', titulo: 'Cuidados com a madeira', texto: 'Lave a tábua de madeira à mão e seque na hora. Passe óleo mineral uma vez por mês.' },
  { id: 'presente', titulo: 'Embalagem para presente', texto: 'A embalagem para presente custa R$ 12 e leva um cartão com a sua mensagem.' },
];
export const PEDIDOS = {
  1042: { item: 'Jogo de 4 canecas', passos: ['Pago', 'Separado', 'Em trânsito', 'Entregue'], em: 2, nota: 'Chega até 8 de janeiro.' },
  1057: { item: 'Tábua de corte grande', passos: ['Pago', 'Separado', 'Em trânsito', 'Entregue'], em: 1, nota: 'Sai para a transportadora amanhã.' },
  1031: { item: 'Moringa de barro', passos: ['Pago', 'Separado', 'Em trânsito', 'Entregue'], em: 3, nota: 'Entregue em 28 de dezembro.' },
};
const VAZIAS = new Set('a o as os um uma uns umas de do da dos das em no na nos nas por pelo pela para pra pro com sem e ou que se eu voce voces meu minha meus minhas seu sua me te isso isto esse essa este esta ele ela eles elas ja nao sim ser estar ter tem tenho posso pode podem como qual quais quando quanto quantos quantas onde quero queria gostaria preciso saber favor oi ola bom boa dia tarde noite tudo bem ate mais muito depois antes la ai so fica faz fazer vou vai foi e era ao aos mas'.split(' '));
/** Jeito do cliente falar -> palavra da política. @type {Record<string, string>} */
const IGUAIS = { devolver: 'devolucao', devolvo: 'devolucao', desisti: 'desistencia', desistiu: 'desistencia', desistir: 'desistencia', arrependi: 'desistencia', dinheiro: 'reembolso', estorno: 'reembolso', reembolsado: 'reembolso', demora: 'prazo', demoram: 'prazo', chega: 'prazo', chegar: 'prazo', leva: 'prazo', parcelar: 'parcela', parcelas: 'parcela', parcelado: 'parcela', vezes: 'parcela', trincado: 'quebrado', trincada: 'quebrado', rachado: 'quebrado', rachada: 'quebrado', quebrada: 'quebrado', quebrou: 'quebrado', microondas: 'micro', lavar: 'lava', lavo: 'lava', buscar: 'retirada', retirar: 'retirada', trocar: 'troca', mudar: 'mudanca', alterar: 'mudanca', nf: 'nota', embrulho: 'embalagem', embrulhar: 'embalagem', gratis: 'gratuita', defeito: 'garantia' };
const limpa = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const final = (p) => p.replace(/(coes|cao|oes|ais|eis|es|s)$/, '');
/** Assuntos que nunca ficam com o robô, mesmo que a busca ache um trecho parecido. */
const PESSOA = [
  [/\b(processo|processar|advogad\w*|procon|justica)\b/, 'O cliente falou em medida legal.'],
  [/\b(cobrad\w+ duas|duas vezes|cobranca duplicada|cobraram|fraude|clonad\w+|golpe)\b/, 'Há uma possível cobrança errada.'],
  [/\b(atendente|humano|falar com (uma|alguma|alguem|um)\b.*|pessoa de verdade)\b/, 'O cliente pediu para falar com uma pessoa.'],
  [/\b(machuc\w+|cortei|queimei|ferid\w+)\b/, 'Alguém pode ter se ferido.'],
];
const PT = { politicas: POLITICAS, vazias: VAZIAS, iguais: IGUAIS, final, pessoa: PESSOA, pedido: /pedido|encomenda|compra|entrega|cade|chega/ };
/** Escolhido com o grupo AJUSTE. O grupo PROVA foi escrito depois e não serviu para ajustar nada. */
export const CORTE = 0.3;

/** Um motor por língua. A conta é a mesma; mudam as políticas, as palavras vazias, os sinônimos e as regras de passagem (linguas.js). */
export function criar({ politicas, vazias, iguais, final, pessoa, pedido: rePedido, cortar } = PT) {
  const raiz = (p) => { const q = iguais[p] ?? p; return q.length > 4 ? final(q).slice(0, 7) : q; };
  /** Chinês não separa palavras com espaço: a língua traz o próprio corte. */
  const termos = cortar ? (t) => cortar(t).filter((x) => x.r) : (t) => (limpa(t).match(/[a-z]{2,}|\d+/g) ?? []).filter((p) => !vazias.has(p)).map((p) => ({ p, r: raiz(p) }));
  /** O texto em pedaços, com as raízes de cada um, para marcar na tela o que ligou a pergunta à política. */
  const pedacos = cortar ? (t) => cortar(t).map((x) => [x.p, x.r ? [x.r] : []]) : (t) => t.split(/([\p{L}\d-]+)/u).map((p) => [p, termos(p).map((x) => x.r)]);
  const DOCS = politicas.map((d) => { const r = termos(`${d.titulo} ${d.titulo} ${d.texto}`).map((t) => t.r); return { ...d, r, set: new Set(r) }; });
  const MEDIO = DOCS.reduce((s, d) => s + d.r.length, 0) / DOCS.length;
  const idf = (r) => { const n = DOCS.filter((d) => d.set.has(r)).length; return Math.log(1 + (DOCS.length - n + 0.5) / (n + 0.5)); };

  /** BM25 (k1 1,4 e b 0,6). Confiança: quanto do peso da pergunta o melhor trecho cobre, de 0 a 1. */
  function buscar(pergunta) {
    const q = [...new Map(termos(pergunta).map((t) => [t.r, t])).values()];
    const total = q.reduce((s, t) => s + idf(t.r), 0);
    return DOCS.map((d) => {
      let nota = 0, coberto = 0; const achou = [], raizes = [];
      for (const { r, p } of q) {
        const f = d.r.filter((x) => x === r).length; if (!f) continue;
        nota += idf(r) * (f * 2.4) / (f + 1.4 * (0.4 + 0.6 * d.r.length / MEDIO)); coberto += idf(r); achou.push(p); raizes.push(r);
      }
      return { id: d.id, titulo: d.titulo, texto: d.texto, nota, confianca: total ? coberto / total : 0, achou, raizes };
    }).filter((d) => d.nota > 0).sort((a, b) => b.nota - a.nota).slice(0, 3);
  }
  function atender(pergunta, corte = CORTE) {
    const t = limpa(pergunta);
    const regra = pessoa.find(([re]) => re.test(t));
    if (regra) return { rota: 'pessoa', motivo: regra[1], achados: [] };
    const num = t.match(/\b(\d{4,})\b/);
    if (num && rePedido.test(t)) {
      const pedido = PEDIDOS[num[1]];
      return pedido ? { rota: 'pedido', numero: num[1], pedido, achados: [] } : { rota: 'pessoa', motivo: `O pedido ${num[1]} não existe no sistema.`, achados: [] };
    }
    const achados = buscar(pergunta);
    if (!achados.length || achados[0].confianca < corte) return { rota: 'pessoa', motivo: 'Nenhuma política responde com segurança.', achados };
    return { rota: 'politica', politica: achados[0], achados };
  }
  return { termos, pedacos, buscar, atender };
}
export const { termos, buscar, atender } = criar();
/** O que deveria acontecer com cada pergunta. */
export const AJUSTE = [
  ['Posso trocar se não servir?', 'troca'], ['Me arrependi da compra, e agora?', 'arrependimento'], ['Quando o estorno cai no cartão?', 'estorno'],
  ['Quantos dias demora para entregar no interior?', 'prazo'], ['A partir de quanto o frete é grátis?', 'frete'], ['Dá para parcelar sem juros?', 'pagamento'],
  ['Aceita boleto?', 'pagamento'], ['A garantia cobre defeito?', 'garantia'], ['Minha caneca chegou trincada', 'quebrado'], ['Posso buscar na loja?', 'retirada'],
  ['Coloquei o endereço errado, dá para mudar?', 'endereco'], ['Cadê a minha nota fiscal?', 'nota'], ['A cerâmica vai no micro-ondas?', 'ceramica'],
  ['Como lavo a tábua de madeira?', 'madeira'], ['Vocês embrulham para presente?', 'presente'], ['Onde está o pedido 1042?', 'pedido'],
  ['Fui cobrado duas vezes', 'pessoa'], ['Vou procurar o Procon', 'pessoa'], ['Quero falar com um atendente', 'pessoa'], ['Cortei a mão com o prato', 'pessoa'],
  ['Vocês vendem para revenda?', 'pessoa'], ['Tem vaga de emprego aí?', 'pessoa'], ['Vocês entregam em Portugal?', 'pessoa'], ['Cadê o pedido 9999?', 'pessoa'],
];
export const PROVA = [
  ['Comprei a cor errada, consigo pegar outra?', 'troca'], ['Não gostei, quero meu dinheiro', 'arrependimento'], ['Paguei no Pix, em quantos dias volta o reembolso?', 'estorno'],
  ['Moro em Contagem, em quantos dias chega?', 'prazo'], ['Quanto custa o frete?', 'frete'], ['Posso pagar em 10 vezes?', 'pagamento'], ['A panela soltou o cabo depois de três meses', 'garantia'],
  ['O prato veio em pedaços', 'quebrado'], ['Que documento levo para retirar?', 'retirada'], ['Vou me mudar antes de o pedido chegar', 'endereco'], ['Preciso da segunda via da nota', 'nota'],
  ['Posso colocar a moringa no forno?', 'ceramica'], ['Minha tábua está ressecada, passo óleo?', 'madeira'], ['Dá para mandar um cartão junto com o presente?', 'presente'], ['O pedido 1031 já foi entregue?', 'pedido'],
  ['Vocês têm loja no Rio?', 'pessoa'], ['Posso pagar com criptomoeda?', 'pessoa'], ['Meu advogado vai entrar em contato', 'pessoa'], ['Não reconheço essa compra, clonaram meu cartão', 'pessoa'], ['Quero um desconto para 200 canecas', 'pessoa'],
];
export function avaliar(corte = CORTE, grupo = PROVA) {
  const casos = grupo.map(([pergunta, esperado]) => { const r = atender(pergunta, corte); const veio = r.rota === 'politica' ? r.politica.id : r.rota; return { pergunta, esperado, veio, ok: veio === esperado }; });
  return { casos, certos: casos.filter((c) => c.ok).length, errado: casos.filter((c) => !c.ok && c.veio !== 'pessoa').length, sobrou: casos.filter((c) => !c.ok && c.veio === 'pessoa').length };
}
