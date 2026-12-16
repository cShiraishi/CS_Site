import { marca } from "@/lib/content";
import {
  chamadaFinal,
  linksDaBio,
  zumub,
  type GrupoDeLinks,
  type LinkDaBio,
} from "@/lib/links";
import { rotaIdioma, type Idioma } from "@/lib/rotas-idioma";

/**
 * A página de links nos três idiomas. A lista (ordem, hrefs, ícones) continua
 * em `lib/links.ts`; aqui ficam só os textos de ES/EN. PT usa os originais.
 */

const TITULOS: Record<"es" | "en", Record<LinkDaBio["id"], { titulo: string; texto: string }>> = {
  es: {
    consultoria: { titulo: "Asesoría online", texto: "Entrenamiento y dieta individuales, con ajustes quincenales" },
    aulas: { titulo: "Clases presenciales", texto: "Entrenamiento personal No Shape, sesiones de 1h30" },
    reset: { titulo: "Reset Metabólico 21 Días", texto: "El programa para volver a empezar" },
    receitas: { titulo: "Recetas Fit", texto: "Postres con menos de 100 kcal y más" },
    gordura: { titulo: "Calcular % de grasa", texto: "Y otras cuatro apps gratuitas" },
    cursos: { titulo: "Cursos", texto: "Reset 21D, Intensidad, Niveles C, B y A" },
    csflix: { titulo: "CSFlix", texto: "Videos y clases" },
    biblioteca: { titulo: "Biblioteca", texto: "Lecturas y materiales" },
    youtube: { titulo: "Canal de YouTube", texto: marca.youtubeNome },
    zumub: { titulo: "Zumub · Suplementos", texto: `Cupón ${zumub.cupom}` },
    site: { titulo: "Entrar al sitio", texto: "carlosseiti.com completo" },
  },
  en: {
    consultoria: { titulo: "Online coaching", texto: "Individual training and diet, adjusted every two weeks" },
    aulas: { titulo: "In-person training", texto: "No Shape personal training, 90-minute sessions" },
    reset: { titulo: "21-Day Metabolic Reset", texto: "The program to start over" },
    receitas: { titulo: "Fit Recipes", texto: "Desserts under 100 kcal and more" },
    gordura: { titulo: "Body fat % calculator", texto: "Plus four more free apps" },
    cursos: { titulo: "Courses", texto: "Reset 21D, Intensity, Levels C, B and A" },
    csflix: { titulo: "CSFlix", texto: "Videos and lessons" },
    biblioteca: { titulo: "Library", texto: "Readings and materials" },
    youtube: { titulo: "YouTube channel", texto: marca.youtubeNome },
    zumub: { titulo: "Zumub · Supplements", texto: `Coupon ${zumub.cupom}` },
    site: { titulo: "Enter the site", texto: "The full carlosseiti.com" },
  },
};

export const TEXTOS_LINKS: Record<
  Idioma,
  {
    titulo: string;
    descricao: string;
    bio: string;
    logotipo: string;
    chamadaFinal: string;
    grupos: Record<Exclude<GrupoDeLinks, "principal">, string>;
  }
> = {
  pt: {
    titulo: `${marca.nome} | No Shape Performance`,
    descricao:
      "Consultoria online de treino e dieta, Reset Metabólico 21 Dias, receitas fit, apps gratuitos, cursos e o cupom da Zumub: tudo do Carlos Seiti num só lugar.",
    bio: "Treino e nutrição com base científica. Emagreça sem dietas extremas.",
    logotipo: "No Shape Performance",
    chamadaFinal: chamadaFinal.titulo,
    grupos: { gratis: "Grátis", conteudo: "Conteúdo", parceiros: "Parceiros", site: "Site" },
  },
  es: {
    titulo: `${marca.nome} | No Shape Performance`,
    descricao:
      "Asesoría online de entrenamiento y dieta, Reset Metabólico 21 Días, recetas fit, apps gratuitas, cursos y el cupón de Zumub: todo de Carlos Seiti en un solo lugar.",
    bio: "Entrenamiento y nutrición con base científica. Adelgaza sin dietas extremas.",
    logotipo: "No Shape Performance",
    chamadaFinal: "Háblame por WhatsApp",
    grupos: { gratis: "Gratis", conteudo: "Contenido", parceiros: "Aliados", site: "Sitio" },
  },
  en: {
    titulo: `${marca.nome} | No Shape Performance`,
    descricao:
      "Online training and nutrition coaching, the 21-Day Metabolic Reset, fit recipes, free apps, courses and the Zumub coupon: everything from Carlos Seiti in one place.",
    bio: "Science-based training and nutrition. Lose fat without extreme diets.",
    logotipo: "No Shape Performance",
    chamadaFinal: "Message me on WhatsApp",
    grupos: { gratis: "Free", conteudo: "Content", parceiros: "Partners", site: "Site" },
  },
};

/** A lista com títulos e links internos no idioma pedido. */
export function linksDaBioNoIdioma(idioma: Idioma): LinkDaBio[] {
  if (idioma === "pt") return linksDaBio;
  return linksDaBio.map((l) => ({
    ...l,
    ...TITULOS[idioma][l.id],
    href: rotaIdioma(idioma, l.href),
  }));
}
