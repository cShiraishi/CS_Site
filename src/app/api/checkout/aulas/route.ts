import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { MOEDA_AULAS, PLANOS_AULAS, PRODUTO_AULAS } from "@/lib/aulas";
import { marca, rotas } from "@/lib/content";
import { criarPedido } from "@/lib/pedidos";
import { criarSessaoCheckout } from "@/lib/stripe";

/**
 * Aulas presenciais No Shape: recebe a disponibilidade do aluno, avisa o
 * Carlos por e-mail e devolve o endereço de pagamento do plano escolhido.
 *
 * Duas coisas independentes, de propósito:
 *  · o aviso sai sempre, pague a pessoa ou não — o horário combina-se depois,
 *    por mensagem, e um pedido de horário sem pagamento ainda é um contacto;
 *  · o pagamento só é aberto se o pedido ficou gravado, porque é pela
 *    referência dele que o webhook da Stripe o declara pago.
 *
 * Como no checkout do Reset, o corpo NÃO traz preço: vem de `lib/aulas.ts`.
 */
export const dynamic = "force-dynamic";

const curto = z.string().trim().max(40);

const Entrada = z.object({
  plano: z.enum(["isolada", "pack5", "pack12"]),
  nome: z.string().trim().min(2, "falta o nome").max(120),
  telefone: z.string().trim().min(6, "falta o telemóvel").max(40),
  email: z.string().trim().email("e-mail inválido").max(160),
  dias: z.array(curto).max(7).default([]),
  periodos: z.array(curto).max(6).default([]),
  horarios: z.string().trim().max(600).default(""),
  obs: z.string().trim().max(600).default(""),
  /* Armadilha para robô, como em /api/checkout: aceita qualquer texto e é
     tratada em silêncio lá embaixo. */
  empresa: z.string().max(200).optional(),
});

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function avisar(d: z.infer<typeof Entrada>, plano: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const destino = process.env.CONTATO_EMAIL ?? marca.email;
  const remetente = process.env.CONTATO_REMETENTE ?? "Site CS <onboarding@resend.dev>";
  const linhas = [
    ["Nome", d.nome],
    ["Telemóvel", d.telefone],
    ["E-mail", d.email],
    ["Plano", plano],
    ["Dias", d.dias.join(", ") || "—"],
    ["Período", d.periodos.join(", ") || "—"],
    ["Melhores horários", d.horarios || "—"],
    ["Notas", d.obs || "—"],
  ]
    .map(([r, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#8C673F">${r}</td><td>${escapar(v)}</td></tr>`)
    .join("");

  try {
    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: remetente,
        to: [destino],
        reply_to: d.email,
        subject: `No Shape — disponibilidade de ${d.nome} (${plano})`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;color:#1D1B19;line-height:1.6">
            <p style="letter-spacing:.18em;font-size:11px;color:#8C673F;text-transform:uppercase">
              Aulas presenciais · nova disponibilidade
            </p>
            <table style="font-size:14px;margin:12px 0 20px">${linhas}</table>
          </div>
        `,
      }),
    });
    if (!resposta.ok) {
      console.error("[aulas] Resend respondeu", resposta.status, await resposta.text());
      return false;
    }
    return true;
  } catch (e) {
    console.error("[aulas] falha no aviso", e);
    return false;
  }
}

export async function POST(req: NextRequest) {
  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "corpo inválido" }, { status: 400 });
  }

  const entrada = Entrada.safeParse(corpo);
  if (!entrada.success) {
    return NextResponse.json(
      { erro: entrada.error.issues[0]?.message ?? "dados inválidos" },
      { status: 400 },
    );
  }
  const d = entrada.data;

  // Silêncio de propósito: o robô recebe 200 e vai embora.
  if (d.empresa) return NextResponse.json({ ok: true, avisado: true, url: null });

  const plano = PLANOS_AULAS[d.plano];
  const preco = `${plano.precoCentavos / 100} €`;
  const avisado = await avisar(d, `${plano.nome} · ${preco}`);

  const pedido = await criarPedido({
    produto: `${PRODUTO_AULAS}-${d.plano}`,
    email: d.email,
    valorCentavos: plano.precoCentavos,
    moeda: MOEDA_AULAS,
    plano: {
      nome: d.nome,
      telefone: d.telefone,
      dias: d.dias,
      periodos: d.periodos,
      horarios: d.horarios,
      obs: d.obs,
    },
    provedor: "stripe",
  });

  if ("erro" in pedido) {
    console.error("[aulas] pedido:", pedido.erro);
    // Nem aviso nem registo: a pessoa precisa de saber que não chegou.
    if (!avisado) {
      return NextResponse.json({ erro: "não consegui enviar agora" }, { status: 502 });
    }
    return NextResponse.json({ ok: true, avisado, url: null });
  }

  const base = `${marca.site}${rotas.aulas}`;
  const sessao = await criarSessaoCheckout({
    referencia: pedido.referencia,
    email: d.email,
    nome: `No Shape · ${plano.nome}`,
    descricao:
      plano.aulas === 1
        ? "1 aula presencial de personal training (1h30) com Carlos Seiti."
        : `${plano.aulas} aulas presenciais de personal training (1h30 cada) com Carlos Seiti.`,
    valorCentavos: plano.precoCentavos,
    moeda: MOEDA_AULAS,
    urlSucesso: `${base}?pago=1#marcar`,
    urlCancelar: `${base}#marcar`,
    parcelas: false,
    locale: "pt",
  });

  if ("erro" in sessao) {
    console.error("[aulas] stripe:", sessao.erro);
    return NextResponse.json({ ok: true, avisado, url: null });
  }

  return NextResponse.json({ ok: true, avisado, url: sessao.url });
}
