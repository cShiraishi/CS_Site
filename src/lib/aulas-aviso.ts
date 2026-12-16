import "server-only";

import { marca } from "./content";

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Avisa o Carlos de uma venda de aulas presenciais, com o contacto que a
 * pessoa deixou no checkout — é por ele que o horário se combina depois.
 *
 * Nunca lança: uma falha no e-mail não pode fazer o webhook responder erro
 * e a Stripe reenviar um pagamento que já ficou registado.
 */
export async function avisarVendaAulas(d: {
  plano: string;
  valorCentavos: number;
  nome?: string | null;
  email?: string | null;
  telefone?: string | null;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const destino = process.env.CONTATO_EMAIL ?? marca.email;
  const remetente = process.env.CONTATO_REMETENTE ?? "Site CS <onboarding@resend.dev>";
  const linhas = [
    ["Plano", d.plano],
    ["Valor", `${d.valorCentavos / 100} €`],
    ["Nome", d.nome || "—"],
    ["Telemóvel", d.telefone || "—"],
    ["E-mail", d.email || "—"],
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
        ...(d.email ? { reply_to: d.email } : {}),
        subject: `No Shape — venda: ${d.plano}${d.nome ? ` (${d.nome})` : ""}`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;color:#1D1B19;line-height:1.6">
            <p style="letter-spacing:.18em;font-size:11px;color:#8C673F;text-transform:uppercase">
              Aulas presenciais · pagamento confirmado
            </p>
            <table style="font-size:14px;margin:12px 0 20px">${linhas}</table>
            <p style="font-size:14px">Falta combinar os horários com o aluno.</p>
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
