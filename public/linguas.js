/**
 * O que muda de uma língua para a outra na busca: palavras vazias, sinônimos, fim de palavra e regras de passagem para uma pessoa.
 * As políticas traduzidas vêm do dicionário da tela (idioma/). O corte de confiança é o mesmo do português.
 */
const LEGAL = 'O cliente falou em medida legal.', COBRANCA = 'Há uma possível cobrança errada.', HUMANO = 'O cliente pediu para falar com uma pessoa.', FERIDO = 'Alguém pode ter se ferido.';
const grupo = (o) => Object.fromEntries(Object.entries(o).flatMap(([para, de]) => de.split(' ').map((p) => [p, para])));

const en = {
  vazias: new Set('a an the of to in on at by for from with without and or but if that this these those it its is are was were be been am do does did have has had i me my you your yours we us our they them he she his her can could may might will would shall should what which who how when where why there here any some all so up out as not no yes please hi hello hey good morning afternoon evening thanks thank just need want like get got take takes put go going come came one other another much many after before until now right over below im ive dont didnt'.split(' ')),
  iguais: grupo({ exchange: 'swap exchanged exchanging fit fits size color colour', mind: 'regret regretted', refund: 'refunded reimbursement reimbursed', delivery: 'deliver delivers delivered deliveries', shipping: 'shipment freight', install: 'installment installments instalment instalments', broken: 'cracked crack shattered smashed chipped broke', pickup: 'pick picking collect collecting', change: 'changed changing edit update moving', invoice: 'receipt bill', ceramic: 'ceramics mug plate jug bowl', wooden: 'wood', wash: 'clean', gift: 'present gifts presents', warranty: 'guarantee warranties', pay: 'payment paying paid payments', money: 'cash', oil: 'oiled', postal: 'zip postcode', return: 'returns returning' }),
  final: (p) => p.replace(/(ations|ation|ings|ing|ies|ed|es|s|y|e)$/, ''),
  pessoa: [
    [/\b(lawsuit|sue|suing|lawyer\w*|attorney\w*|court|legal action|consumer (agency|protection|rights))\b/, LEGAL],
    [/\b(charged (me )?(twice|two times|double|again)|double charge\w*|duplicate charge\w*|overcharged|fraud\w*|cloned|scam\w*|stolen card|unauthorized)\b/, COBRANCA],
    [/\b(agent|human|representative|real person|(talk|speak) (to|with) (a|an|some|someone|somebody)\b.*)\b/, HUMANO],
    [/\b(hurt (my|me|his|her)|injur\w+|cut my|burn(ed|t) my|bleeding|wound\w*)\b/, FERIDO],
  ],
  pedido: /order|package|parcel|purchase|deliver|where|arriv|track/,
};
const es = {
  vazias: new Set('a al ante con contra de del desde durante e el ella ellas ello ellos en entre era es esa ese eso esta este esto estan estoy fue fui ha hay hasta la las le les lo los me mi mis mucho muy mas ni no nos o para pero por porque que quien se si sin sobre son soy su sus te tengo tiene tienen ti tu tus un una uno unas unos y ya yo usted ustedes como cual cuales cuando cuanto cuanta cuantos cuantas donde puedo puede pueden puedes quiero quisiera necesito hola buenas buenos dias tarde noche favor gracias todo toda ahora luego despues antes mismo ser estar tener hacer hace hacen va van voy'.split(' ')),
  iguais: grupo({ cambio: 'cambiar cambiarlo cambiarla cambios sirve talla color', arrepent: 'arrepenti arrepentiste arrepentimiento arrepiento', reembolso: 'devuelven reembolsan reembolsado', entrega: 'entregan entregar tarda tardan demora demoran llega llegar', cuota: 'cuotas parcelas plazos veces', roto: 'rota rajada rajado quebrado quebrada rompio rompieron astillada', retiro: 'retirar recoger buscar buscarlo buscarla pasar', modifica: 'modificar modificarla corregir', direccion: 'domicilio', ciudad: 'ciudades interior', factura: 'boleta recibo', lava: 'lavo lavar limpiar limpio lavarla', regalo: 'envuelven envolver regalos', garantia: 'defecto defectos', microondas: 'micro', gratis: 'gratuito gratuita', taza: 'tazas', devolver: 'devolverla devolverlo devolucion', horno: 'hornear' }),
  final: (p) => p.replace(/(ciones|cion|es|os|as|s|o|a)$/, ''),
  pessoa: [
    [/\b(demanda\w*|abogad\w*|justicia|juicio|denuncia\w*|defensa del consumidor|profeco|sernac|procon)\b/, LEGAL],
    [/\b(cobr\w+ (dos|2) veces|dos veces|doble cobro|cobro (doble|duplicado)|fraude|clonaron|clonad\w+|estafa\w*)\b/, COBRANCA],
    [/\b(agente|humano|asesor\w*|hablar con (un|una|alguien|algun)\b.*|persona (de verdad|real))\b/, HUMANO],
    [/\b(lastim\w+|me corte|me queme|herid\w+|sangr\w+)\b/, FERIDO],
  ],
  pedido: /pedido|orden|paquete|compra|entrega|donde|llega/,
};

/* Chinês: o corte acha primeiro as palavras da lista, a mais comprida antes. O que sobra entre elas conta uma palavra a cada dois caracteres. */
const ZH = grupo({
  换货: '换货 换一个 换一件 能换 换掉 调换 不合适 买错', 反悔: '反悔 不想要 后悔 取消订单', 退货: '退货 退掉', 退款: '退款 退钱 返款', 到账: '到账', 信用卡: '信用卡 卡里', pix: 'pix', boleto: 'boleto', 期: '分期 期', 免息: '免息 利息',
  送货: '送货 配送 送到 送达 几天 多久 天能到', 工作日: '工作日', 免运费: '免运费 包邮 免邮', 运费: '运费 邮费', 邮编: '邮编', 付款: '付款 支付 付钱', 保修: '保修 质保', 缺陷: '缺陷 质量问题 毛病', 磨损: '磨损',
  破损: '破损 裂了 裂开 碎了 碎成 打碎 坏了 破了 有裂', 碎片: '碎片', 照片: '照片', 自取: '自取 店里取 到店取 去店里', 证件: '证件 身份证', 地址: '地址', 修改: '修改 填错 改吗 能改 改地址 更改', 发票: '发票', 补打: '补打 补一份 补开', 邮件: '邮件',
  陶瓷: '陶瓷 瓷器', 微波炉: '微波炉', 洗碗机: '洗碗机', 烤箱: '烤箱', 木: '木砧板 木制品 木头 砧板', 洗: '手洗 怎么洗 清洗', 矿物油: '矿物油 涂油 上油', 礼品: '礼品 礼物 送礼', 包装: '包装 包成', 卡片: '卡片 贺卡', 留言: '留言', 商品: '商品 产品 东西', 订单: '订单', 收货: '收货 收到', 首府: '首府', 城市: '城市', 保养: '保养', 免费: '免费',
});
const LISTA = Object.keys(ZH).sort((a, b) => b.length - a.length), VAZIO = /^[\s\p{P}的了吗呢吧啊我你您们他她它是在有和与或及也都就还要想请可以能会不没到后前内时把被给从为什么怎么哪里多少几个一这那下上再过需须均按附]/u;
function cortar(t) {
  const r = []; let resto = '';
  const fecha = () => { for (const p of resto.match(/..?/gsu) ?? []) r.push({ p, r: p.toLowerCase() }); resto = ''; };
  for (let i = 0; i < t.length;) {
    const aqui = t.slice(i), baixo = aqui.toLowerCase(), w = LISTA.find((x) => baixo.startsWith(x)), n = aqui.match(/^[a-z\d$]+/i);
    if (w) { fecha(); r.push({ p: aqui.slice(0, w.length), r: ZH[w] }); i += w.length; }
    else if (n) { fecha(); r.push({ p: n[0], r: n[0].toLowerCase() }); i += n[0].length; }
    else if (VAZIO.test(aqui)) { fecha(); r.push({ p: aqui[0], r: '' }); i++; }
    else resto += t[i++];
  }
  fecha(); return r;
}
const zh = {
  vazias: new Set(), iguais: {}, final: (p) => p, cortar,
  pessoa: [
    [/律师|起诉|法院|法律|消费者协会|消协|12315/, LEGAL],
    [/重复扣|扣了两次|扣了两遍|多扣|两次扣|盗刷|诈骗|欺诈|被骗/, COBRANCA],
    [/人工|真人|客服人员|找(个|一个)?人/, HUMANO],
    [/割伤|受伤|划伤|烫伤|烧伤|流血/, FERIDO],
  ],
  pedido: /订单|包裹|快递|单号|送到/,
};
export const LINGUAS = { en, es, zh };
