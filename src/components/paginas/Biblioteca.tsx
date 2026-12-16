import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Arrow, Container, Eyebrow, buttonClass } from "@/components/ui";
import { marca, rotas } from "@/lib/content";
import { TEXTOS_BIBLIOTECA, livroNoIdioma } from "@/lib/i18n/biblioteca";
import { jsonLdBiblioteca } from "@/lib/jsonld";
import { bibliotecaOrdenada, type Leitura } from "@/lib/leituras";
import { LANG_HTML, metadataPagina, rotaIdioma, type Idioma } from "@/lib/rotas-idioma";

/**
 * Biblioteca — compartilhada por /biblioteca, /es/biblioteca e
 * /en/biblioteca. Os livros são em português; em ES/EN a interface e os
 * títulos vêm traduzidos e cada livro leva a nota de idioma.
 */

export function metadataBiblioteca(idioma: Idioma): Metadata {
  const t = TEXTOS_BIBLIOTECA[idioma];
  const base = metadataPagina({
    idioma,
    caminho: rotas.biblioteca,
    titulo: t.seoTitulo,
    descricao: t.seoDescricao,
    imagem: {
      url: "/brand/cs-mark.jpg",
      width: 1024,
      height: 1024,
      alt: `${t.ogAlt} — ${marca.nome}`,
    },
  });
  return {
    ...base,
    openGraph: { ...base.openGraph, type: "article", description: t.ogDescricao },
  };
}

/** JSON-LD: PT usa o de `lib/jsonld`; ES/EN montam a versão localizada. */
function jsonLd(idioma: Idioma, livros: Leitura[]) {
  if (idioma === "pt") return jsonLdBiblioteca(livros);
  const t = TEXTOS_BIBLIOTECA[idioma];
  const url = `${marca.site}${rotaIdioma(idioma, rotas.biblioteca)}`;
  const pessoa = { "@id": `${marca.site}/#pessoa` };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#pagina`,
        url,
        name: t.jsonLdNome,
        inLanguage: LANG_HTML[idioma],
        author: pessoa,
        description: t.jsonLdDescricao,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: livros.length,
          itemListElement: livros.map((livro, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Book",
              name: livro.titulo,
              ...(livro.subtitulo ? { description: livro.subtitulo } : {}),
              numberOfPages: livro.total,
              author: pessoa,
              // O livro em si continua em português.
              inLanguage: "pt-BR",
              url: `${marca.site}${rotaIdioma(idioma, `/leitura/${livro.slug}`)}`,
            },
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: t.inicio,
            item: `${marca.site}${rotaIdioma(idioma, "/inicio")}`,
          },
          { "@type": "ListItem", position: 2, name: t.biblioteca, item: url },
        ],
      },
    ],
  };
}

export async function PaginaBiblioteca({ idioma }: { idioma: Idioma }) {
  const t = TEXTOS_BIBLIOTECA[idioma];
  const livros = (await bibliotecaOrdenada()).map((l) => livroNoIdioma(l, idioma));
  const destaque = livros[0];
  const paginas = livros.reduce((soma, l) => soma + l.total, 0);
  const rotaLivro = (slug: string) => rotaIdioma(idioma, `/leitura/${slug}`);

  return (
    <>
      <Header tone="escuro" idioma={idioma} />

      <main className="bg-grafite text-porcelana">
        {/* ── Destaque ──────────────────────────────────────── */}
        <section className="relative overflow-hidden pt-32 sm:pt-40">
          <div
            aria-hidden
            className="diagonals pointer-events-none absolute -right-32 -top-20 h-[30rem] w-[30rem] opacity-[0.12] [mask-image:radial-gradient(circle_at_70%_30%,black,transparent_70%)]"
          />

          <Container className="relative">
            <nav aria-label={t.voceEstaEm} className="pt-8">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-porcelana/50">
                <li>
                  <Link href={rotaIdioma(idioma, "/inicio")} className="transition-colors hover:text-ouro">
                    {t.inicio}
                  </Link>
                </li>
                <li aria-hidden className="text-porcelana/30">
                  /
                </li>
                <li aria-current="page" className="text-porcelana/80">
                  {t.biblioteca}
                </li>
              </ol>
            </nav>

            <div className="grid items-center gap-12 pb-16 pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20 lg:pb-24">
              <div className="rise">
                <Eyebrow tone="claro">{t.eyebrow(livros.length, paginas)}</Eyebrow>

                <h1 className="t-display mt-8 text-balance text-porcelana">
                  {t.tituloLinhas[0]}
                  <br />
                  {t.tituloLinhas[1]}
                </h1>

                <p className="t-sub mt-8 max-w-xl text-pretty text-porcelana/70">{t.sub}</p>

                {t.notaIdiomaGeral && (
                  <p className="mt-4 text-xs uppercase tracking-[0.14em] text-porcelana/45">
                    {t.notaIdiomaGeral}
                  </p>
                )}

                {destaque && (
                  <div className="mt-10 border-l border-ouro/40 pl-6">
                    <p className="t-eyebrow text-ouro">{t.comecePorEste}</p>
                    <p className="mt-3 font-display text-2xl text-porcelana">
                      {destaque.titulo}
                    </p>
                    {destaque.subtitulo && (
                      <p className="mt-2 max-w-md text-[0.95rem] leading-relaxed text-porcelana/65">
                        {destaque.subtitulo}
                      </p>
                    )}
                    <Link
                      href={rotaLivro(destaque.slug)}
                      className="group mt-5 inline-flex items-center gap-2.5 rounded-full bg-ouro px-6 py-3 text-sm font-medium tracking-wide text-grafite transition-all duration-300 hover:bg-porcelana"
                    >
                      {t.lerAsPaginas(destaque.total)}
                      <Arrow />
                    </Link>
                  </div>
                )}
              </div>

              {/* Capa do destaque */}
              {destaque && (
                <div className="rise mx-auto w-48 sm:w-60 lg:w-full lg:max-w-[19rem]">
                  <Link
                    href={rotaLivro(destaque.slug)}
                    className="group block overflow-hidden rounded-sm shadow-[0_30px_70px_-40px_rgba(0,0,0,0.9)] ring-1 ring-porcelana/12 transition-transform duration-500 hover:-translate-y-2"
                  >
                    <Image
                      src={`/leitura/${destaque.slug}/${destaque.paginas[0].arquivo}`}
                      alt={t.capaDe(destaque.titulo)}
                      width={destaque.largura}
                      height={destaque.altura}
                      priority
                      sizes="(max-width: 1024px) 60vw, 300px"
                      className="h-auto w-full"
                    />
                  </Link>
                </div>
              )}
            </div>
          </Container>
        </section>

        {/* ── Todos os livros ───────────────────────────────── */}
        <Container className="pb-24 sm:pb-28">
          <div className="border-t border-porcelana/12 pt-12">
            <h2 className="t-eyebrow text-porcelana/50">{t.todosOsTitulos}</h2>

            <ul className="stagger mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {livros.map((l) => (
                <li key={l.slug}>
                  <Link href={rotaLivro(l.slug)} className="group block">
                    {/* Ao passar o rato, a capa abre e mostra o miolo —
                        o mesmo gesto do leitor, em miniatura. */}
                    <span className="capa-3d relative block">
                      <span
                        className="relative block overflow-hidden rounded-sm ring-1 ring-porcelana/12"
                        style={{ aspectRatio: `${l.proporcao}` }}
                      >
                        {l.paginas[1] && (
                          <Image
                            src={`/leitura/${l.slug}/${l.paginas[1].arquivo}`}
                            alt=""
                            width={l.largura}
                            height={l.altura}
                            sizes="(max-width: 640px) 90vw, 340px"
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        )}

                        <span className="capa-folha absolute inset-0 origin-left overflow-hidden rounded-sm">
                          <Image
                            src={`/leitura/${l.slug}/${l.paginas[0].arquivo}`}
                            alt={t.capaDe(l.titulo)}
                            width={l.largura}
                            height={l.altura}
                            sizes="(max-width: 640px) 90vw, 340px"
                            className="h-full w-full object-cover"
                          />
                          <span
                            aria-hidden
                            className="capa-vinco pointer-events-none absolute inset-y-0 left-0 w-1/4"
                          />
                        </span>
                      </span>
                    </span>

                    <span className="mt-5 block font-display text-xl text-porcelana transition-colors group-hover:text-ouro">
                      {l.titulo}
                    </span>
                    {l.subtitulo && (
                      <span className="mt-1.5 block text-sm leading-snug text-porcelana/55">
                        {l.subtitulo}
                      </span>
                    )}
                    {t.notaIdioma && (
                      <span className="mt-2 block text-[0.7rem] text-porcelana/40">
                        {t.notaIdioma}
                      </span>
                    )}
                    <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ouro">
                      {t.lerAsPaginas(l.total)}
                      <Arrow />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>

        {/* ── Ponte ─────────────────────────────────────────── */}
        <Container className="pb-28">
          <div className="border-t border-porcelana/12 pt-12">
            <h2 className="t-title max-w-xl text-balance text-porcelana">{t.ponteTitulo}</h2>
            <p className="mt-6 max-w-lg leading-relaxed text-porcelana/65">{t.ponteTexto}</p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href={rotaIdioma(idioma, "/inicio#contato")} className={buttonClass("consultoria")}>
                {t.comecarConsultoria}
                <Arrow />
              </Link>
              <Link
                href={rotaIdioma(idioma, rotas.calculadora)}
                className="group inline-flex items-center gap-2.5 rounded-full border border-porcelana/25 px-7 py-4 text-sm text-porcelana/80 transition-all duration-300 hover:border-ouro hover:text-ouro"
              >
                {t.calcularCalorias}
                <Arrow />
              </Link>
            </div>
          </div>
        </Container>
      </main>

      <Footer idioma={idioma} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(idioma, livros)) }}
      />
    </>
  );
}
