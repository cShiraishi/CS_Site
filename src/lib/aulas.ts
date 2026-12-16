/**
 * Aulas presenciais No Shape — os três planos à venda.
 *
 * O preço vive aqui, no servidor: a rota de checkout nunca aceita o valor
 * que o navegador manda. A página estática (public/aulas-presenciais) só
 * mostra estes mesmos números; ao mudar um preço, mude nos dois lugares.
 */
export const PLANOS_AULAS = {
  isolada: { nome: "Aula isolada", aulas: 1, precoCentavos: 10000 },
  pack5: { nome: "Pack 5 aulas", aulas: 5, precoCentavos: 30000 },
  pack12: { nome: "Pack 12 aulas", aulas: 12, precoCentavos: 50000 },
} as const;

export type PlanoAulas = keyof typeof PLANOS_AULAS;

export const MOEDA_AULAS = "EUR";

/** Prefixo do `produto` no pedido — diferente do Reset, para não liberar o app. */
export const PRODUTO_AULAS = "aulas-no-shape";
