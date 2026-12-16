/**
 * Entrada do site — a página de links (o que o Linktree fazia), agora na
 * raiz, com a marca No Shape Performance.
 *
 * Para mudar a página, edite só esta lista: a ordem aqui é a ordem na tela.
 * Um link novo entra com um objeto; um link morto sai apagando a linha.
 * Os textos de ES/EN ficam em `lib/i18n/links.ts`, pela mesma chave `id`.
 */
import { marca, rotas } from "./content";

export type GrupoDeLinks = "principal" | "gratis" | "conteudo" | "parceiros" | "site";

export type IconeDoLink =
  | "consultoria"
  | "halter"
  | "raio"
  | "receitas"
  | "medida"
  | "cursos"
  | "play"
  | "livro"
  | "youtube"
  | "zumub"
  | "site";

export type LinkDaBio = {
  /** Chave estável — as traduções (`lib/i18n/links.ts`) usam esta. */
  id:
    | "consultoria"
    | "aulas"
    | "reset"
    | "receitas"
    | "gordura"
    | "cursos"
    | "csflix"
    | "biblioteca"
    | "youtube"
    | "zumub"
    | "site";
  titulo: string;
  /** Linha de apoio, por baixo do título. */
  texto: string;
  href: string;
  icone: IconeDoLink;
  grupo: GrupoDeLinks;
  /** O cartão dourado do topo. Um só. */
  destaque?: boolean;
};

/**
 * Atribuição: quem chega pela bio precisa aparecer como bio no CRM, não como
 * tráfego direto. `lib/campanha.ts` repassa o que a *visita* trouxe; aqui a
 * origem é conhecida de antemão — é sempre o link do perfil.
 */
function comOrigem(base: string, conteudo: string): string {
  let url: URL;
  try {
    url = new URL(base);
  } catch {
    return base;
  }
  url.searchParams.set("utm_source", "bio");
  url.searchParams.set("utm_medium", "link-na-bio");
  url.searchParams.set("utm_campaign", "organico");
  url.searchParams.set("utm_content", conteudo);
  return url.toString();
}

/** Loja parceira — o cupom é o motivo do link existir. */
export const zumub = {
  loja: "https://www.zumub.com/PT",
  cupom: "CS15",
} as const;

export const linksDaBio: LinkDaBio[] = [
  {
    id: "consultoria",
    titulo: "Consultoria online",
    texto: "Treino e dieta individuais, com ajustes quinzenais",
    href: comOrigem(marca.formulario, "consultoria"),
    icone: "consultoria",
    grupo: "principal",
    destaque: true,
  },
  {
    id: "aulas",
    titulo: "Aulas presenciais",
    texto: "Personal training No Shape, sessões de 1h30",
    href: rotas.aulas,
    icone: "halter",
    grupo: "principal",
  },
  {
    id: "reset",
    titulo: "Reset Metabólico 21 Dias",
    texto: "O programa para recomeçar",
    href: rotas.programa,
    icone: "raio",
    grupo: "principal",
  },
  {
    id: "receitas",
    titulo: "Receitas Fit",
    texto: "Sobremesas com menos de 100 kcal e mais",
    href: rotas.receitas,
    icone: "receitas",
    grupo: "gratis",
  },
  {
    id: "gordura",
    titulo: "Calcular % de gordura",
    texto: "E mais quatro apps gratuitos",
    href: rotas.gordura,
    icone: "medida",
    grupo: "gratis",
  },
  {
    id: "cursos",
    titulo: "Cursos",
    texto: "Reset 21D, Intensidade, Níveis C, B e A",
    href: rotas.cursos,
    icone: "cursos",
    grupo: "conteudo",
  },
  {
    id: "csflix",
    titulo: "CSFlix",
    texto: "Vídeos e aulas",
    href: rotas.csflix,
    icone: "play",
    grupo: "conteudo",
  },
  {
    id: "biblioteca",
    titulo: "Biblioteca",
    texto: "Leituras e materiais",
    href: rotas.biblioteca,
    icone: "livro",
    grupo: "conteudo",
  },
  {
    id: "youtube",
    titulo: "Canal do YouTube",
    texto: marca.youtubeNome,
    href: marca.youtube,
    icone: "youtube",
    grupo: "conteudo",
  },
  {
    id: "zumub",
    titulo: "Zumub · Suplementos",
    texto: `Cupom ${zumub.cupom}`,
    href: comOrigem(zumub.loja, "zumub"),
    icone: "zumub",
    grupo: "parceiros",
  },
  {
    id: "site",
    titulo: "Entrar no site",
    texto: "carlosseiti.com completo",
    href: rotas.inicio,
    icone: "site",
    grupo: "site",
  },
];

/** Botão de baixo — onde o Linktree punha a chamada dele, aqui vai a nossa. */
export const chamadaFinal = {
  titulo: "Falar comigo no WhatsApp",
  href: marca.whatsapp,
} as const;
