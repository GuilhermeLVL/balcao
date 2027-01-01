# Balcão

**Responde o cliente com a política da loja e mostra a fonte. Quando não tem base, chama uma pessoa.**

[English](README.md) · Português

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

```mermaid
flowchart LR
  Q[Pergunta] --> S{Assunto delicado?}
  S -- sim --> P((Pessoa))
  S -- não --> B[BM25 nas políticas]
  B --> C{Cobre 30% da pergunta?}
  C -- sim --> A[Resposta com fonte]
  C -- não --> P
```

## Decisões de projeto

| Decisão | Por quê | O que custa |
| --- | --- | --- |
| Começar pelo BM25 | É barato e explicável, e vira a régua para qualquer modelo | Não entende sinônimo |
| Errar para o lado seguro | Seis dos oito erros chamaram uma pessoa | Mais trabalho para a equipe |
| Publicar o número ruim | A prova separada mostra o que consertar | Parece pior que o número do ajuste |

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

## Arquivos

- `public/motor.js`: políticas, busca, regras e os dois conjuntos de perguntas.
- `public/app.js`: telas de conversa e de prova.
