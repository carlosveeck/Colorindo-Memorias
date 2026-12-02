# Análise de Custo — Colorindo Memórias

Data de referência: 16/11/2026
Base de dados: relatório de uso (`/api/uso`) de uma sessão real + log do servidor.

## 1. Preços de referência

| Modelo | Unidade | Preço |
|---|---|---|
| `gpt-5.6-luna` (entrada) | 1M tokens | US$ 0,20 |
| `gpt-5.6-luna` (saída) | 1M tokens | US$ 1,20 |
| `gpt-image-1-mini` (entrada) | 1M tokens | US$ 2,50 |
| `gpt-image-1-mini` (saída) | 1M tokens | US$ 8,00 |
| `gpt-image-2.5-flare` (entrada) | 1M tokens | US$ 8,00 |
| `gpt-image-2.5-flare` (saída) | 1M tokens | US$ 30,00 |
| `gpt-live-1` (voz) | minuto | US$ 0,05 |

## 2. Custo desta execução

| Componente | Modelo | Tokens (entrada) | Tokens (saída) | Custo |
|---|---|---|---|---|
| Roteiro | `gpt-5.6-luna` | 1 507 | 846 | **US$ 0,001317** |
| Imagem (2 páginas) | `gpt-image-1-mini` | 1 492 | 2 112 | **US$ 0,020626** |
| Voz (215 s ≈ 3,58 min) | `gpt-live-1` | — | — | **US$ 0,179167** |
| **Total** | | | | **US$ 0,201109** |

Detalhamento do roteiro:
- Entrada: 1 507 × US$ 0,20/M = US$ 0,000301
- Saída: 846 × US$ 1,20/M = US$ 0,001015

Detalhamento da imagem (2 páginas):
- Entrada: 1 492 × US$ 2,50/M = US$ 0,003730
- Saída: 2 112 × US$ 8,00/M = US$ 0,016896

Detalhamento da voz:
- 215 s ÷ 60 = 3,583 min × US$ 0,05 = US$ 0,179167

> **Observação:** a voz domina o custo (~89% do total). A duração da sessão
> depende do tempo de conversa, não do número de imagens.

## 3. O efeito da primeira imagem

A primeira imagem **não recebe a imagem anterior como referência**, então sua
entrada de tokens é bem menor que a das demais. Log do servidor:

```
[uso] imagem (gpt-image-1-mini): entrada=201  saída=1056 total=1257   ← página 1
[uso] imagem (gpt-image-1-mini): entrada=1291 saída=1056 total=2347   ← página 2 (com referência)
```

| Imagem | Entrada (tokens) | Saída (tokens) | Custo (mini) |
|---|---|---|---|
| 1ª (sem referência) | 201 | 1 056 | US$ 0,008951 |
| 2ª em diante (com referência) | 1 291 | 1 056 | US$ 0,011676 |

A diferença de entrada (1 291 − 201 = 1 090 tokens) equivale à imagem de
referência de 1024×1024. A primeira imagem custa ~23% menos que as seguintes.

## 4. Projeção para 10 imagens

Considerando **1 primeira imagem** (201 tokens de entrada) e **9 imagens
subsequentes** (1 291 tokens de entrada cada), todas com saída de 1 056 tokens:

- Entrada total = 201 + 9 × 1 291 = **11 820 tokens**
- Saída total = 10 × 1 056 = **10 560 tokens**

| Custo | `gpt-image-1-mini` |
|---|---|
| Entrada (11 820 × US$ 2,50/M) | US$ 0,029550 |
| Saída (10 560 × US$ 8,00/M) | US$ 0,084480 |
| **Subtotal imagem (10 páginas)** | **US$ 0,114030** |

### Importante: método de cálculo

Se multiplicássemos o custo de 2 imagens por 5 (método ingênuo), chegaríamos a
US$ 0,103130 — **~10,6% abaixo** do valor correto. Isso acontece porque a média
de entrada de 2 imagens (746 tokens) é puxada para baixo pela primeira imagem
barata. Com 10 imagens, 9 delas são "caras" (com referência), então a média real
sobe para 1 182 tokens.

## 5. Custo total projetado (livro com 10 imagens)

O roteiro é gerado **uma vez por livro**, mas sua saída cresce com o número de
páginas (~5× para 10 páginas em relação às 2 desta execução). A entrada
(transcrição da conversa) permanece fixa.

| Componente | Custo |
|---|---|
| Roteiro — 10 páginas (`gpt-5.6-luna`) | US$ 0,005377 |
| Imagem — 10 páginas (`gpt-image-1-mini`) | US$ 0,114030 |
| Voz — 215 s (`gpt-live-1`) | US$ 0,179167 |
| **Total por livro** | **US$ 0,298574** |

Detalhamento do roteiro escalado (5× na saída, entrada fixa):
- Entrada: 1 507 × US$ 0,20/M = US$ 0,000301
- Saída: 846 × 5 = 4 230 × US$ 1,20/M = US$ 0,005076

Média por imagem (mini): US$ 0,011403.

## 6. Comparação com `gpt-image-2.5-flare`

Preços do `gpt-image-2.5-flare`: entrada US$ 8,00/M, saída US$ 30,00/M.

Para as mesmas 10 imagens (11 820 tokens de entrada, 10 560 de saída):

| Modelo | Entrada | Saída | Custo imagem | Custo total do livro |
|---|---|---|---|---|
| `gpt-image-1-mini` | US$ 0,029550 | US$ 0,084480 | US$ 0,114030 | US$ 0,298574 |
| `gpt-image-2.5-flare` | US$ 0,094560 | US$ 0,316800 | US$ 0,411360 | US$ 0,595904 |

O custo total do livro inclui roteiro (US$ 0,005377) e voz (US$ 0,179167).

Com o `gpt-image-2.5-flare`, o livro com 10 imagens custa ~US$ 0,60 — cerca de
**2× mais caro** que com o `gpt-image-1-mini` (~US$ 0,30). A imagem passa a ser
o componente dominante do custo, superando a voz.

Custo por imagem:
- `gpt-image-1-mini`: US$ 0,011403
- `gpt-image-2.5-flare`: US$ 0,041136

## 7. Considerações

1. **No `gpt-image-1-mini`, a voz ainda é o principal custo** (~60% do total de
   US$ 0,30). No `gpt-image-2.5-flare`, a imagem ultrapassa a voz (~69% do
   total de US$ 0,60). Reduzir a duração da conversa tem mais impacto no custo
   quando o modelo de imagem é barato.

2. **O custo de imagem é dominado pela saída**, pois cada imagem gerada custa
   1 056 tokens de saída (US$ 8/M no mini, US$ 30/M no flare).

3. **O roteiro é pequeno** (~US$ 0,005 por livro com 10 páginas).

4. **Voz delegada não contabilizada:** o relatório desta sessão não incluiu a
   categoria `voz_backend` (tokens do raciocínio delegado ao `gpt-5.6-luna`
   durante a conversa por voz). Se a delegação estiver ativa, o custo real da
   voz será ligeiramente maior que os US$ 0,179 mostrados aqui.

5. **Escalabilidade** (10 imagens, ~3,5 min de voz por livro):

   | Modelo | Custo por livro | 100 livros | 1 000 livros |
   |---|---|---|---|
   | `gpt-image-1-mini` | US$ 0,298574 | US$ 29,86 | US$ 298,57 |
   | `gpt-image-2.5-flare` | US$ 0,595904 | US$ 59,59 | US$ 595,90 |
