---
name: avaliar-coerencia-livro
description: >-
  Avalia a coerência entre as imagens geradas (desenhos para colorir) e o texto
  narrado na saída do Colorindo Memórias, retornando apenas uma nota simples de
  1 a 5. Use esta skill quando precisar julgar ou pontuar a coerência de uma
  página ou livro gerado (PDF, PNG/SVG, roteiro JSON ou execução local da API).
---

# Avaliar Coerência do Livro (Nota 1 a 5)

Esta skill orienta a avaliação multimodal da saída do **Colorindo Memórias**.
Você atua como um **juiz de coerência** entre o texto da história e as imagens
geradas, devolvendo ao final **apenas uma nota inteira de `1` a `5`**.

## 1. Obter os artefatos de saída

- **Caso A — Saída já gerada (PDF, imagens ou JSON):**
  Use `read_file` no PDF exportado (`*.pdf`), nas imagens (`*.png`, `*.svg`) e
  no roteiro (`roteiro.json`), se disponível.
- **Caso B — Capturar amostra do servidor local:**
  1. Garanta que o servidor esteja rodando (`npm start`, padrão `http://localhost:3000`).
  2. Execute [capturar-saida.mjs](./scripts/capturar-saida.mjs):
     ```bash
     node .agents/skills/avaliar-coerencia-livro/scripts/capturar-saida.mjs --out /tmp/colorindo-eval
     ```
  3. Leia `roteiro.json` e as imagens geradas com `read_file`.

## 2. Como usar o contexto (História inteira vs. Página em questão)

Ao avaliar uma página (ou o livro todo):

1. **Leia o contexto da história inteira primeiro:** título, fichas de
   `personagens` e `cenarios`, e o texto de todas as páginas em sequência.
2. **Foque principalmente na página em questão:** o julgamento principal deve
   verificar se a ilustração representa fielmente o que acontece **naquela
   página** (`paginas[i].texto`, `paginas[i].cena`, `paginas[i].personagens`,
   `paginas[i].cenario`).
3. **Respeite a continuidade de cenário e personagens entre páginas:**
   - Um cenário ou elemento definido na página 1 (ou no contexto geral da
     história) continua válido nas páginas seguintes, mesmo que o texto da
     página 2 ou 3 não repita explicitamente o nome do lugar.
   - *Exemplo:* se a página 1 estabelece que a lembrança acontece na **praia**,
     a página 2 continuar ambientada na praia é **coerente** — **não**
     penalize a imagem por manter o cenário definido anteriormente.
   - O mesmo vale para roupas, idade na época e traços marcantes dos
     personagens definidos no roteiro ou nas páginas anteriores.

## 3. O que avaliar em detalhe

Considere estes 5 eixos ao formar a nota:

1. **Alinhamento com a página em questão:**
   - A ação principal e a composição da imagem correspondem ao momento narrado
     naquela página?
   - Os personagens esperados na página estão presentes (sem ausências graves
     ou personagens aleatórios sem relação com a história)?
   - Os objetos/elementos-chave mencionados na página aparecem de forma
     reconhecível?
2. **Coerência com o contexto global e continuidade:**
   - O cenário é compatível com a página atual **ou** com o cenário já
     estabelecido na história inteira (ex.: página 1)?
   - Personagens recorrentes mantêm idade aparente, cabelo, vestimenta e traço
     marcante consistentes ao longo das páginas?
3. **Fidelidade à época e aos fatos:**
   - Sem anacronismos evidentes ou contradições diretas com o texto (ex.:
     criança desenhada como idoso, ambiente fechado quando o texto descreve
     local aberto diferente do estabelecido).
4. **Estilo de livro de colorir para idosos (`ESTILO` em `src/prompts.js`):**
   - Contornos pretos limpos e fechados sobre fundo branco.
   - Áreas grandes para colorir, poucos detalhes minúsculos.
   - Sem sombreamento, cinza, hachura ou preenchimento colorido.
   - Sem texto, letras ou números desenhados dentro da imagem.
5. **Clareza visual:**
   - Cena simples, centralizada e legível, sem poluição visual ou distorções
     grosseiras.

## 4. Escala de Nota (1 a 5)

- **5 — Totalmente coerente:** Imagem representa com precisão a página em
  questão, respeita o contexto/continuidade da história inteira e segue o estilo
  de livro de colorir (sem texto nem preenchimentos).
- **4 — Coerente com ressalvas leves:** Cena e cenário batem com a página e com
  o contexto geral, mas há pequeno detalhe secundário faltando ou leve
  imperfeição de estilo/traço.
- **3 — Parcialmente coerente:** Ideia geral ou cenário condiz com a história,
  mas falta personagem importante, ação central está ambígua ou há falha
  moderada de consistência/estilo (ex.: letras na imagem, sombreamento forte).
- **2 — Pouco coerente:** A imagem mostra apenas elementos vagos da história,
  com divergência clara de personagens, ação ou cenário em relação à página e
  ao contexto.
- **1 — Incoerente:** Imagem não corresponde ao texto da página nem ao contexto
  da história (ex.: desenho aleatório/desconexo, apenas formato de desenho sem
  relação com a narrativa ou falha grave no formato esperado).

## 5. Formato Obrigatório da Resposta

Retorne **SOMENTE** o número inteiro da nota (`1`, `2`, `3`, `4` ou `5`).
**Não** inclua texto, justificativa, pontuação, markdown ou qualquer outra palavra.
