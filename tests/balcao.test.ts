import test from 'node:test';
import assert from 'node:assert/strict';
import { atender, avaliar, AJUSTE, PROVA, CORTE } from '../public/motor.js';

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
