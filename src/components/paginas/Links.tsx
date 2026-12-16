import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { marca } from "@/lib/content";
import { TEXTOS_LINKS, linksDaBioNoIdioma } from "@/lib/i18n/links";
import { chamadaFinal, type GrupoDeLinks, type IconeDoLink, type LinkDaBio } from "@/lib/links";
import { alternativasIdioma, rotaIdioma, type Idioma } from "@/lib/rotas-idioma";
import { metadataRaiz } from "@/components/RaizHtml";

/**
 * Entrada do site — a página de links, compartilhada por /, /es e /en.
 * Marca No Shape Performance: preto, branco e dourado, como o logotipo.
 */

const LOGO = { url: "/brand/no-shape.webp", width: 1290, height: 655 };

export function metadataLinks(idioma: Idioma): Metadata {
  const t = TEXTOS_LINKS[idioma];
  const raiz = metadataRaiz(idioma);
  const url = rotaIdioma(idioma, "/");
  const imagem = { ...LOGO, alt: t.logotipo };
  return {
    title: { absolute: t.titulo },
    description: t.descricao,
    alternates: { canonical: url, languages: alternativasIdioma("/") },
    openGraph: {
      ...raiz.openGraph,
      url: `${marca.site}${url === "/" ? "" : url}`,
      title: t.titulo,
      description: t.descricao,
      images: [imagem],
    },
    twitter: {
      card: "summary_large_image",
      title: t.titulo,
      description: t.descricao,
      images: [imagem.url],
    },
  };
}

const OURO = "linear-gradient(135deg,#f6cf6a 0%,#e3a82b 45%,#b9801a 100%)";

function externo(href: string) {
  return href.startsWith("http");
}

const traco = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function Glifo({ nome }: { nome: IconeDoLink }) {
  const desenho: Record<IconeDoLink, React.ReactNode> = {
    consultoria: <path {...traco} d="M4 5h16v11H9l-5 4z" />,
    halter: <path {...traco} d="M3 9v6M6.5 6.5v11M6.5 12h11M17.5 6.5v11M21 9v6" />,
    raio: <path fill="currentColor" d="M13 2 4 14h6l-1 8 9-12h-6z" />,
    receitas: <path {...traco} d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z" />,
    medida: (
      <g {...traco}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 12 16 8M12 3v2M21 12h-2M3 12h2" />
      </g>
    ),
    cursos: (
      <g {...traco}>
        <path d="m2 9 10-5 10 5-10 5z" />
        <path d="M6 11v5c3 3 9 3 12 0v-5" />
      </g>
    ),
    play: <path fill="currentColor" d="M8 5v14l11-7z" />,
    livro: <path {...traco} d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z" />,
    youtube: (
      <g>
        <rect {...traco} x="2" y="5" width="20" height="14" rx="4" />
        <path fill="currentColor" d="m10 9 5 3-5 3z" />
      </g>
    ),
    zumub: (
      <g fill="currentColor">
        <path d="M7 18 13 7h3.4L10.4 18Z" />
        <path d="M12.6 18 18.6 7H21l-6 11Z" />
        <path d="M3 18 6.8 11h2L5 18Z" />
      </g>
    ),
    site: (
      <g {...traco}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
      </g>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5">
      {desenho[nome]}
    </svg>
  );
}

function Cartao({ link }: { link: LinkDaBio }) {
  const fora = externo(link.href);
  return (
    <Link
      href={link.href}
      target={fora ? "_blank" : undefined}
      rel={fora ? "noopener noreferrer" : undefined}
      style={link.destaque ? { background: OURO } : undefined}
      className={`flex items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-transform duration-200 hover:-translate-y-0.5 ${
        link.destaque
          ? "border-transparent text-[#111] shadow-[0_12px_36px_-12px_rgba(227,168,43,0.65)]"
          : "border-[#262626] bg-[#141414] text-[#f4f1ea] hover:border-[#e3a82b]"
      }`}
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
          link.destaque ? "bg-black/15 text-[#111]" : "bg-[#1d1a14] text-[#f6cf6a]"
        }`}
      >
        <Glifo nome={link.icone} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-extrabold uppercase italic leading-tight tracking-[0.02em]">
          {link.titulo}
        </span>
        <span className={`mt-0.5 block text-sm ${link.destaque ? "text-black/70" : "text-[#a8a39a]"}`}>
          {link.texto}
        </span>
      </span>
      <span aria-hidden className={link.destaque ? "text-black/70" : "text-[#a8a39a]"}>
        →
      </span>
    </Link>
  );
}

const ORDEM: GrupoDeLinks[] = ["principal", "gratis", "conteudo", "parceiros", "site"];

export function PaginaLinks({ idioma }: { idioma: Idioma }) {
  const t = TEXTOS_LINKS[idioma];
  const links = linksDaBioNoIdioma(idioma);

  return (
    <main
      data-sem-porta
      className="min-h-screen w-full bg-[#070707] text-[#f4f1ea]"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 80% 45% at 50% 0%, rgba(227,168,43,0.14), transparent 70%)",
      }}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-[32.5rem] flex-col px-[1.125rem] pb-12 pt-5 text-center">
        <Image
          src={LOGO.url}
          alt={t.logotipo}
          width={LOGO.width}
          height={LOGO.height}
          priority
          sizes="(max-width: 480px) 82vw, 340px"
          className="mx-auto h-auto w-[min(340px,82%)] mix-blend-lighten"
        />

        <h1 className="mt-4 text-2xl font-black uppercase italic tracking-[0.01em]">{marca.nome}</h1>
        <p className="mx-auto mt-1.5 max-w-[23.75rem] text-[0.98rem] text-[#a8a39a]">{t.bio}</p>

        {ORDEM.map((grupo) => {
          const doGrupo = links.filter((l) => l.grupo === grupo);
          if (doGrupo.length === 0) return null;
          return (
            <section key={grupo} className="mt-6">
              {grupo !== "principal" ? (
                <h2 className="mb-3 flex items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-[0.42em] text-[#e3a82b] before:h-px before:flex-1 before:bg-[#262626] after:h-px after:flex-1 after:bg-[#262626]">
                  {t.grupos[grupo]}
                </h2>
              ) : null}
              <ul className="flex flex-col gap-[0.6875rem]">
                {doGrupo.map((link) => (
                  <li key={link.id}>
                    <Cartao link={link} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <div className="mt-auto pt-10">
          <Link
            href={chamadaFinal.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full border border-[#262626] px-6 py-3 text-sm font-semibold text-[#f4f1ea] transition-colors hover:border-[#e3a82b] hover:text-[#f6cf6a]"
          >
            {t.chamadaFinal}
          </Link>
          <p className="mt-5 text-[0.66rem] uppercase tracking-[0.16em] text-[#a8a39a]/70">
            {marca.nome} · No Shape Performance
          </p>
        </div>
      </div>
    </main>
  );
}
