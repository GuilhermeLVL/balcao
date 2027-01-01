import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { LINGUAS } from '../public/linguas.js';
import { atender, avaliar, criar, AJUSTE, POLITICAS, PROVA, CORTE } from '../public/motor.js';

// Os textos da galeria citam estes números. Se a busca mudar, os textos precisam mudar junto.
test('balcao: o placar publicado é o placar real', () => {
  const novo = avaliar(CORTE, PROVA);
  assert.deepEqual([avaliar(CORTE, AJUSTE).certos, AJUSTE.length], [24, 24]);
  assert.deepEqual([novo.certos, novo.sobrou, novo.errado, PROVA.length], [12, 6, 2, 20]);
});
test('balcao: assunto delicado vai para uma pessoa mesmo com trecho parecido', () => {
  for (const q of ['Fui cobrado duas vezes no frete', 'Meu advogado pediu a nota fiscal', 'Cortei a mão, tem garantia?']) assert.equal(atender(q).rota, 'pessoa', q);
});
test('balcao: pedido que não existe não vira resposta inventada', () => assert.equal(atender('Cadê o pedido 9999?').rota, 'pessoa'));
test('balcao: em inglês, espanhol e chinês, cada pergunta de ajuste chega ao lugar certo', () => {
  for (const l of ['en', 'es', 'zh'] as const) {
    let D: Record<string, string> = {}; vm.runInNewContext(readFileSync(new URL(`../public/idioma/${l}.js`, import.meta.url), 'utf8'), { Idioma: { dic: (o: Record<string, string>) => (D = o) } });
    const m = criar({ ...LINGUAS[l], politicas: POLITICAS.map((p: { titulo: string; texto: string }) => ({ ...p, titulo: D[p.titulo], texto: D[p.texto] })) });
    for (const [q, certo] of AJUSTE) { const r = m.atender(D[q]); assert.equal(r.rota === 'politica' ? r.politica.id : r.rota, certo, `${l}: ${D[q]}`); }
    for (const p of POLITICAS) assert.equal(m.pedacos(D[p.texto]).map((x: [string]) => x[0]).join(''), D[p.texto], `${l}: marcar não muda o texto`);
  }
});
