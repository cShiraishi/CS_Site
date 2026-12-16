import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { MOEDA_AULAS, PLANOS_AULAS, PRODUTO_AULAS } from "@/lib/aulas";
import { marca, rotas } from "@/lib/content";
import { criarPedido } from "@/lib/pedidos";
import { criarSessaoCheckout } from "@/lib/stripe";

/**
 * Aulas presenciais No Shape: abre o checkout da Stripe do plano escolhido.
 *
 * Venda direta — a página não pede dados. Nome, e-mail e telemóvel são
 * recolhidos pela Stripe no checkout e chegam ao Carlos no aviso que o
 * webhook envia quando o pagamento confirma; o horário combina-se depois.
 *
 * Como no checkout do Reset, o corpo NÃO traz preço: vem de `lib/aulas.ts`.
 */
export const dynamic = "force-dynamic";

const Entrada = z.object({
  plano: z.enum(["isolada", "pack5", "pack12"]),
});

/**
 * A tabela de pedidos exige um e-mail, e aqui ele só existe depois do
 * checkout. Fica este marcador; o e-mail verdadeiro está na Stripe e no
 * aviso de venda.
 */
const EMAIL_PENDENTE = "aulas-checkout@carlosseiti.com";

export async function POST(req: NextRequest) {
  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "corpo inválido" }, { status: 400 });
  }

  const entrada = Entrada.safeParse(corpo);
  if (!entrada.success) {
    return NextResponse.json({ erro: "plano inválido" }, { status: 400 });
  }

  const chave = entrada.data.plano;
  const plano = PLANOS_AULAS[chave];

  // O pedido vem primeiro: é pela referência dele que o webhook o declara pago.
  const pedido = await criarPedido({
    produto: `${PRODUTO_AULAS}-${chave}`,
    email: EMAIL_PENDENTE,
    valorCentavos: plano.precoCentavos,
    moeda: MOEDA_AULAS,
    provedor: "stripe",
  });

  /* Sem pedido gravado a venda segue na mesma: o registo fica na Stripe e o
     webhook avisa pelo `metadata.produto`. Perder a venda por uma falha no
     registo seria o pior dos dois erros. */
  const referencia = "erro" in pedido ? undefined : pedido.referencia;
  if ("erro" in pedido) console.error("[aulas] pedido:", pedido.erro);

  const base = `${marca.site}${rotas.aulas}`;
  const sessao = await criarSessaoCheckout({
    referencia,
    nome: `No Shape · ${plano.nome}`,
    descricao:
      plano.aulas === 1
        ? "1 aula presencial de personal training (1h30) com Carlos Seiti. Para 1 ou 2 pessoas."
        : `${plano.aulas} aulas presenciais de personal training (1h30 cada) com Carlos Seiti. Para 1 ou 2 pessoas.`,
    valorCentavos: plano.precoCentavos,
    moeda: MOEDA_AULAS,
    urlSucesso: `${base}?pago=1#precos`,
    urlCancelar: `${base}#precos`,
    parcelas: false,
    locale: "pt",
    pedirTelefone: true,
    metadata: { produto: PRODUTO_AULAS, plano: plano.nome },
  });

  if ("erro" in sessao) {
    console.error("[aulas] stripe:", sessao.erro);
    return NextResponse.json({ erro: "não consegui abrir o pagamento agora" }, { status: 502 });
  }

  return NextResponse.json({ url: sessao.url });
}
