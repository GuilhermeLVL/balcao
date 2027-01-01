# Balcão

**Responde al cliente con la política de la tienda y muestra la fuente. Cuando no tiene base, llama a una persona.**

[English](README.md) · [Português](README.pt-BR.md) · Español

![Un chat responde sobre una taza rota, y el panel muestra el fragmento de la política que sostiene la respuesta](docs/screen.webp)

**[Ábrelo en el navegador](https://full-stack-ai-portfolio.vercel.app/projects?p=balcao)**

## El problema

Un asistente de tienda que inventa respuestas crea promesas que la empresa no puede cumplir. Lo difícil es saber cuándo no responder.

## Cómo funciona

1. Los temas delicados, como un cobro equivocado, una herida o una acción legal, van directo a una persona.
2. BM25 ordena 14 políticas según el peso de las palabras que comparten con la pregunta.
3. Si el mejor fragmento cubre menos del 30% del peso de la pregunta, el sistema no responde.
4. El cliente recibe el fragmento con su fuente, o una persona recibe la pregunta con el motivo.

## Arquitectura

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/architecture.es-dark.svg">
  <img alt="Un tema sensible va a una persona. Las demás preguntas buscan un número de pedido y luego las políticas. La respuesta solo sale cuando el fragmento cubre lo suficiente de la pregunta." src="docs/readme/architecture.es.svg">
</picture>

## Decisiones de diseño

| Decisión | Por qué | Lo que cuesta |
| --- | --- | --- |
| Empezar con BM25 | Es barato, se puede explicar y sirve de vara para medir cualquier modelo | No reconoce sinónimos |
| Fallar del lado seguro | Seis de los ocho errores llamaron a una persona | Más trabajo para el equipo |
| Publicar el número malo | El resultado con preguntas nuevas muestra qué corregir | Se ve peor que el del ajuste |

## Patrones usados en el código

| Patrón | Dónde |
| :-- | :-- |
| Reglas antes de la búsqueda, para lo que el robot no debe tocar | [`public/motor.js`](public/motor.js) (`PESSOA`) |
| Rechazo por debajo de un umbral de confianza | `CORTE`, `atender` |
| La respuesta es el propio fragmento, nunca reescrito | `buscar` |
| Conjuntos de ajuste y de prueba separados | `AJUSTE`, `PROVA`, `avaliar` |

## Cómo se probó

Se ajustó con 24 preguntas. Después se escribieron 20 nuevas, y nada más cambió.

| | Aciertos |
| --- | --: |
| Preguntas de ajuste | 24 de 24 |
| Preguntas nuevas | 12 de 20 |

De los ocho errores, seis fueron a una persona sin necesidad y dos fueron respuestas equivocadas. Las dos cuentas también corren en la demostración.

## Cómo ejecutarlo

```bash
npm install
npm start        # http://localhost:3000
npm test
```

## Límites

- Los conjuntos son pequeños y los escribió el mismo autor de la búsqueda.
- Las palabras tienen que coincidir. "Llegó en pedazos" no encuentra "producto roto".
- La tienda, las políticas y los pedidos son inventados. La pantalla, las políticas y la búsqueda funcionan en portugués, inglés, español y chino. Los resultados de arriba se midieron en portugués.

## Archivos

- `public/motor.js`: políticas, búsqueda, reglas y los dos conjuntos de preguntas.
- `public/linguas.js`, `public/idioma/`: reglas de palabras y textos de cada idioma.
- `public/app.js`: pantallas de chat y de prueba.

## Licencia

[MIT](LICENSE). Hecho por [Guilherme Pinheiro de Oliveira](https://full-stack-ai-portfolio.vercel.app/).
