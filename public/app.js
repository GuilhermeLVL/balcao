import { atender, avaliar, termos, CORTE, AJUSTE, PROVA, POLITICAS } from './motor.js';
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
const pct = (n) => `${Math.round(n * 100)}%`;
const titulo = (id) => id === 'pessoa' ? 'Pessoa' : id === 'pedido' ? 'Consulta de pedido' : POLITICAS.find((p) => p.id === id).titulo;
const IDEIAS = ['Minha caneca chegou trincada', 'Onde está o pedido 1042?', 'Fui cobrado duas vezes', 'Vocês entregam em Portugal?', 'A cerâmica vai no micro-ondas?', 'Quando o estorno cai no cartão?'];

/** Marca no trecho as palavras que ligaram a pergunta à política. */
function marcado(texto, raizes) {
  const p = el('p');
  for (const parte of texto.split(/([\p{L}\d-]+)/u)) p.append(termos(parte).some((t) => raizes.includes(t.r)) ? el('mark', { textContent: parte }) : parte);
  return p;
}
function fala(quem, ...conteudo) { const f = el('div', { className: `fala ${quem}` }, ...conteudo); $('#falas').append(f); $('#falas').scrollTop = 1e6; return f; }

function mostrarBase(r, pergunta) {
  const b = $('#base'); b.replaceChildren(); b.dataset.rota = r.rota;
  if (r.rota === 'pessoa') {
    b.append(el('h1', { textContent: 'Passei para uma pessoa' }), el('p', { className: 'motivo', textContent: r.motivo }));
    b.append(el('div', { className: 'ficha' }, el('h2', { textContent: 'O que o atendente recebe' }),
      el('dl', {}, el('dt', { textContent: 'Pergunta' }), el('dd', { textContent: pergunta }), el('dt', { textContent: 'Por que veio' }), el('dd', { textContent: r.motivo }),
        el('dt', { textContent: 'Já respondido' }), el('dd', { textContent: 'Nada. O cliente só recebeu o aviso da passagem.' }))));
  } else if (r.rota === 'pedido') {
    b.append(el('h1', { textContent: 'Consultei o sistema de pedidos' }), el('p', { className: 'motivo', textContent: `Pedido ${r.numero}: ${r.pedido.item}` }));
    b.append(el('ol', { className: 'passos' }, ...r.pedido.passos.map((p, i) => { const li = el('li', { textContent: p }); if (i <= r.pedido.em) li.dataset.foi = ''; if (i === r.pedido.em) li.setAttribute('aria-current', 'step'); return li; })));
  } else b.append(el('h1', { textContent: 'Achei na política da loja' }), el('p', { className: 'motivo', textContent: `“${r.politica.titulo}” cobre ${pct(r.politica.confianca)} do peso da pergunta. O mínimo para responder é ${pct(CORTE)}.` }));
  if (r.achados.length) b.append(el('div', { className: 'achados' }, ...r.achados.map((a, i) => {
    const d = el('article', {}, el('h2', {}, a.titulo, el('b', { textContent: pct(a.confianca) })), el('i'), marcado(a.texto, a.raizes));
    d.style.setProperty('--c', a.confianca); d.style.setProperty('--i', i); if (i === 0 && r.rota === 'politica') d.dataset.usado = ''; return d;
  })));
}
let vez = 0;
function perguntar(pergunta) {
  const q = pergunta.trim(); if (!q) return; const id = ++vez; fala('cliente', q);
  const r = atender(q); const espera = fala('loja pensa', el('i'), el('i'), el('i'));
  setTimeout(() => {
    espera.remove();
    if (r.rota === 'pessoa') fala('loja', 'Vou chamar uma pessoa da equipe para cuidar disso. Ela já recebe a sua pergunta.');
    else if (r.rota === 'pedido') fala('loja', `Seu pedido (${r.pedido.item}) está em: ${r.pedido.passos[r.pedido.em].toLowerCase()}. ${r.pedido.nota}`);
    else fala('loja', r.politica.texto, el('small', { textContent: `Fonte: política “${r.politica.titulo}”` }));
    if (id === vez) mostrarBase(r, q);
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 550);
}
$('#ideias').append(...IDEIAS.map((t) => el('button', { type: 'button', textContent: t, onclick: () => perguntar(t) })));
$('#form').onsubmit = (e) => { e.preventDefault(); perguntar($('#campo').value); $('#campo').value = ''; };

function desenharProva(corte) {
  const novo = avaliar(corte, PROVA), ensaio = avaliar(corte, AJUSTE);
  $('#placar').replaceChildren(
    el('div', {}, el('b', { textContent: `${ensaio.certos} de ${AJUSTE.length}` }), el('span', { textContent: 'nas perguntas que usei para ajustar' })),
    el('div', { className: 'forte' }, el('b', { textContent: `${novo.certos} de ${PROVA.length}` }), el('span', { textContent: 'nas perguntas novas, escritas depois' })),
    el('div', {}, el('b', { textContent: novo.errado }), el('span', { textContent: novo.errado === 1 ? 'resposta errada ao cliente' : 'respostas erradas ao cliente' })),
    el('div', {}, el('b', { textContent: novo.sobrou }), el('span', { textContent: 'foram para uma pessoa sem precisar' })));
  $('#valor').textContent = pct(corte);
  $('#casos').replaceChildren(...novo.casos.map((c) => { const li = el('li', {}, el('span', { textContent: c.pergunta }), el('em', { textContent: c.ok ? `Certo: ${titulo(c.veio)}` : c.veio === 'pessoa' ? `Foi para pessoa. Era ${titulo(c.esperado)}` : `Errou: ${titulo(c.veio)}. Era ${titulo(c.esperado)}` })); li.dataset.r = c.ok ? 'ok' : c.veio === 'pessoa' ? 'seguro' : 'erro'; return li; }));
}
const faixa = el('input', { type: 'range', min: 10, max: 90, step: 5, value: CORTE * 100, id: 'corte' });
faixa.oninput = () => desenharProva(faixa.value / 100);
$('#prova').append(
  el('div', { className: 'lado' }, el('h1', { textContent: 'Ir bem no ensaio não prova nada' }),
    el('p', { textContent: 'A busca por palavras acerta tudo no grupo que usei para ajustar. Com perguntas novas, perde quando o cliente usa outras palavras: “veio em pedaços” em vez de “quebrado”.' }),
    el('label', { htmlFor: 'corte' }, 'Confiança mínima para responder ', el('b', { id: 'valor' })), faixa,
    el('p', { className: 'dica', textContent: 'Mais alta, erra menos e chama mais gente. Mais baixa, responde mais e arrisca mais.' })),
  el('div', { className: 'direita' }, el('div', { id: 'placar' }), el('ul', { id: 'casos' })));
desenharProva(CORTE);
for (const b of document.querySelectorAll('[data-tela]')) b.onclick = () => { for (const o of document.querySelectorAll('[data-tela]')) { o.setAttribute('aria-pressed', o === b); $(`#${o.dataset.tela}`).hidden = o !== b; } };
perguntar(IDEIAS[0]);
