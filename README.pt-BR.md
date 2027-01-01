# Balcão

**Responde o cliente com a política da loja e mostra a fonte. Quando não tem base, chama uma pessoa.**

[English](README.md) · Português · [Español](README.es.md)

![Um chat responde sobre uma caneca quebrada, e o painel mostra o trecho da política que sustenta a resposta](docs/screen.webp)

**[Abra no navegador](https://full-stack-ai-portfolio.vercel.app/projects?p=balcao)**

## O problema

Assistente de loja que inventa resposta cria promessa que a empresa não pode cumprir. O difícil é saber quando não responder.

## Como funciona

1. Assunto delicado, como cobrança errada, ferimento ou medida legal, vai direto para uma pessoa.
2. O BM25 ordena 14 políticas pelo peso das palavras em comum com a pergunta.
3. Se o melhor trecho cobre menos de 30% do peso da pergunta, o sistema não responde.
4. O cliente recebe o trecho com a fonte, ou uma pessoa recebe a pergunta com o motivo.

## Arquitetura

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/architecture.pt-BR-dark.svg">
  <img alt="Assunto sensível vai para uma pessoa. As outras perguntas procuram um número de pedido e depois as políticas. A resposta só sai quando o trecho cobre o bastante da pergunta." src="docs/readme/architecture.pt-BR.svg">
</picture>

## Decisões de projeto

| Decisão | Por quê | O que custa |
| --- | --- | --- |
| Começar pelo BM25 | É barato e explicável, e vira a régua para qualquer modelo | Não entende sinônimo |
| Errar para o lado seguro | Seis dos oito erros chamaram uma pessoa | Mais trabalho para a equipe |
| Publicar o número ruim | A prova separada mostra o que consertar | Parece pior que o número do ajuste |

## Padrões usados no código

| Padrão | Onde |
| :-- | :-- |
| Regras antes da busca, para o que o robô não deve tocar | [`public/motor.js`](public/motor.js) (`PESSOA`) |
| Recusa abaixo de um corte de confiança | `CORTE`, `atender` |
| A resposta é o próprio trecho, nunca reescrito | `buscar` |
| Grupos de ajuste e de prova separados | `AJUSTE`, `PROVA`, `avaliar` |

## Como foi testado

O ajuste usou 24 perguntas. Depois foram escritas outras 20, sem mudar mais nada.

| | Certas |
| --- | --: |
| Perguntas do ajuste | 24 de 24 |
| Perguntas novas | 12 de 20 |

Dos oito erros, seis foram para uma pessoa sem precisar e dois foram respostas erradas. As duas contas também rodam na tela da demonstração.

## Como rodar

```bash
npm install
npm start        # http://localhost:3000
npm test
```

## Limites

- Os conjuntos são pequenos e escritos por quem fez a busca.
- As palavras precisam coincidir. "Veio em pedaços" não encontra "produto quebrado".
- Loja, políticas e pedidos são fictícios.
- A tela, as políticas e a busca funcionam em português, inglês, espanhol e chinês. Os números acima foram medidos em português.

## Arquivos

- `public/motor.js`: políticas, busca, regras e os dois conjuntos de perguntas.
- `public/linguas.js`, `public/idioma/`: regras de palavras e textos de cada língua.
- `public/app.js`: telas de conversa e de prova.

## Licença

[MIT](LICENSE). Feito por [Guilherme Pinheiro de Oliveira](https://full-stack-ai-portfolio.vercel.app/).
