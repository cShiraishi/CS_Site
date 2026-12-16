import { NextResponse, type NextRequest } from "next/server";

import { PRODUTO_AULAS } from "@/lib/aulas";
import { avisarVendaAulas } from "@/lib/aulas-aviso";
import { registrarPagamento, type EstadoPedido } from "@/lib/pedidos";
import { eventoStripeValido } from "@/lib/stripe";

/**
 * Webhook da Stripe — o único lugar que declara pago um pedido do Reset.
 *
 * Eventos a assinar no painel (Developers → Webhooks), apontando para
 * https://carlosseiti.com/api/pagamentos/stripe :
 *   · checkout.session.completed            (cartão: já vem pago)
 *   · checkout.session.async_payment_succeeded (Pix/boleto pagos depois)
 *   · checkout.session.async_payment_failed
 *   · charge.refunded
 *
 * O valor é conferido contra o pedido em `registrarPagamento`.
 */
export const dynamic = "force-dynamic";

type Sessao = {
  id: string;
  client_reference_id?: string | null;
  metadata?: Record<string, string> | null;
  payment_status?: string;
  amount_total?: number | null;
  payment_intent?: string | null;
  payment_method_types?: string[];
  customer_details?: { name?: string | null; email?: string | null; phone?: string | null } | null;
};

type Cobranca = {
  id: string;
  amount: number;
  payment_intent?: string | null;
  metadata?: Record<string, string> | null;
};

export async function POST(req: NextRequest) {
  const corpo = await req.text();
  if (!(await eventoStripeValido(corpo, req.headers.get("stripe-signature")))) {
    return NextResponse.json({ erro: "assinatura inválida" }, { status: 401 });
  }

  const evento = JSON.parse(corpo) as { type: string; data: { object: unknown } };

  let referencia: string | null | undefined;
  let estado: EstadoPedido | null = null;
  let valor = 0;
  let pagamentoId = "";
  let metodo: string | null = null;
  /* Venda de aulas presenciais: guarda a sessão para avisar o Carlos. */
  let aulas: Sessao | null = null;

  if (evento.type.startsWith("checkout.session.")) {
    const s = evento.data.object as Sessao;
    referencia = s.client_reference_id ?? s.metadata?.referencia;
    valor = s.amount_total ?? 0;
    pagamentoId = s.payment_intent ?? s.id;
    metodo = s.payment_method_types?.join(",") ?? null;
    if (s.metadata?.produto === PRODUTO_AULAS) aulas = s;
    if (evento.type === "checkout.session.async_payment_failed") estado = "recusado";
    else if (s.payment_status === "paid") estado = "pago";
    else estado = "pendente"; // Pix/boleto gerado, ainda não pago
  } else if (evento.type === "charge.refunded") {
    const c = evento.data.object as Cobranca;
    referencia = c.metadata?.referencia;
    valor = c.amount;
    pagamentoId = c.payment_intent ?? c.id;
    estado = "reembolsado";
  } else {
    return NextResponse.json({ ok: true });
  }

  if (!referencia || !estado) {
    /* Aulas vendidas sem pedido gravado (ver /api/checkout/aulas): não há o
       que registar, mas a venda existe e o Carlos precisa de saber dela. */
    if (aulas && estado === "pago" && evento.type !== "checkout.session.async_payment_failed") {
      await avisarVendaAulas({
        plano: aulas.metadata?.plano ?? "Aulas presenciais",
        valorCentavos: valor,
        nome: aulas.customer_details?.name,
        email: aulas.customer_details?.email,
        telefone: aulas.customer_details?.phone,
      });
    }
    return NextResponse.json({ ok: true });
  }

  const r = await registrarPagamento({ referencia, pagamentoId, estado, valorCentavos: valor, metodo });
  if ("erro" in r) {
    console.error("[stripe] registro:", r.erro);
    return NextResponse.json({ erro: "falha ao registrar" }, { status: 500 });
  }
  /* Só na primeira confirmação (`mudou`): as notificações chegam repetidas,
     e cada uma seria um aviso a mais para a mesma venda. */
  if (aulas && estado === "pago" && r.mudou) {
    await avisarVendaAulas({
      plano: aulas.metadata?.plano ?? "Aulas presenciais",
      valorCentavos: valor,
      nome: aulas.customer_details?.name,
      email: aulas.customer_details?.email,
      telefone: aulas.customer_details?.phone,
    });
  }

  return NextResponse.json({ ok: true, mudou: r.mudou });
}
