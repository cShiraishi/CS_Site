import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Aplicar } from "@/components/Aplicar";
import { ComoFunciona, Hero, Resultados, SobreCurto } from "@/components/sections";
import { marca, rotas } from "@/lib/content";
import { jsonLd } from "@/lib/jsonld";
import { metadataRaiz } from "@/components/RaizHtml";
import { alternativasIdioma } from "@/lib/rotas-idioma";

/* A home deixou a raiz (dez/2026): canonical e hreflang apontam para /inicio. */
const raiz = metadataRaiz("pt");
export const metadata: Metadata = {
  alternates: { canonical: rotas.inicio, languages: alternativasIdioma(rotas.inicio) },
  openGraph: { ...raiz.openGraph, url: `${marca.site}${rotas.inicio}` },
};

/**
 * Home enxuta (nov/2026): um objetivo só, começar a consultoria.
 *
 * Promessa → prova → como funciona → quem é → começar. "Para quem é", os
 * pilares e a faixa de credenciais saíram; as ferramentas gratuitas
 * continuam no dock, em "Ferramentas", fora do caminho principal.
 */
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Resultados />
        <ComoFunciona />
        <SobreCurto />
        <Aplicar />
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()) }}
      />
    </>
  );
}
