# Balcão

**Answers customers from the store policy and shows the source. Without grounds, it calls a person.**

English · [Português](README.pt-BR.md)

![A chat answers about a broken mug and the panel shows the policy passage that supports the answer](docs/screen.webp)

**[Try it in the browser](https://full-stack-ai-portfolio.vercel.app/projects?p=balcao)**

## The problem

A store assistant that makes up answers creates promises the company cannot keep. The hard part is knowing when not to answer.

## How it works

1. Sensitive topics, such as wrong charges, injuries or legal action, go straight to a person.
2. BM25 ranks 14 policies by the weight of the words they share with the question.
3. If the best passage covers less than 30% of the question weight, the system does not answer.
4. The customer gets the passage with its source, or a person gets the question with the reason.

## Architecture

```mermaid
flowchart LR
  Q[Question] --> S{Sensitive topic?}
  S -- yes --> P((Person))
  S -- no --> B[BM25 over policies]
  B --> C{Covers 30% of the question?}
  C -- yes --> A[Answer with source]
  C -- no --> P
```

## Design decisions

| Decision | Why | What it costs |
| --- | --- | --- |
| Start with BM25 | It is cheap and explainable, and becomes the yardstick for any model | It misses synonyms |
| Fail on the safe side | Six of the eight misses called a person | More work for the team |
| Publish the bad number | The held-out score shows what to fix next | It looks worse than the tuning score |

## How it was tested

It was tuned on 24 questions. Then 20 new ones were written, and nothing else changed.

| | Correct |
| --- | --: |
| Tuning questions | 24 of 24 |
| New questions | 12 of 20 |

Of the eight misses, six went to a person needlessly and two were wrong answers. Both counts also run on the demo screen.

## Run it

```bash
npm install
npm start        # http://localhost:3000
npm test
```

## Limits

- The sets are small and written by the same author as the search.
- Words must match. "It came in pieces" does not find "broken product".
- The store, policies and orders are made up. The interface is in Portuguese.

## Files

- `public/motor.js`: policies, search, rules and both question sets.
- `public/app.js`: chat and proof screens.
