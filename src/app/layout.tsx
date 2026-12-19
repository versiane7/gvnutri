import type { Metadata, Viewport } from "next";
import { Archivo, Cormorant_Garamond, IBM_Plex_Mono, Manrope } from "next/font/google";

import { SmoothScroll } from "@/components/effects/SmoothScroll";
import { SITE } from "@/data/site";

import "./globals.css";

/* Títulos — Archivo com eixo de largura: no wdth 125 e peso 800 vira um
   grotesco expandido, firme e institucional; em itálico leve faz os
   destaques editoriais. */
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-archivo",
});

/* Texto corrido — Manrope, muito legível em telas pequenas. */
const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-manrope",
});

/* Marca — serifa clássica do "GV" do logo. */
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-cormorant",
});

/* Legendas, índices e rótulos de figura — a voz de "laboratório". */
const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-plex-mono",
});

const description =
  "Entenda como a dopamina influencia motivação, desejo, foco, aprendizado e hábitos. Mapa mental interativo, atlas ilustrado do cérebro e conteúdo baseado em evidências científicas.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Dopamina: entenda o sistema que move o seu cérebro | GV Nutrition",
    template: "%s | GV Nutrition",
  },
  description,
  keywords: [
    "dopamina",
    "neurociência",
    "motivação",
    "sistema de recompensa",
    "núcleo accumbens",
    "área tegmental ventral",
    "hábitos",
    "foco",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Dopamina: entenda o sistema que move o seu cérebro",
    description,
    locale: "pt_BR",
    type: "website",
    siteName: SITE.name,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#11141b",
  viewportFit: "cover",
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: SITE.name, url: SITE.url, inLanguage: "pt-BR" },
    { "@type": "Organization", name: SITE.name, url: SITE.url, sameAs: [SITE.instagram] },
    {
      "@type": "Article",
      headline: "Dopamina: entenda o sistema que move o seu cérebro",
      inLanguage: "pt-BR",
      about: ["Dopamina", "Neurociência", "Motivação", "Sistema de recompensa"],
      educationalUse: "Divulgação científica",
      url: SITE.url,
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${cormorant.variable} ${manrope.variable} ${plexMono.variable}`}>
      {/* extensões do navegador injetam atributos no body */}
      <body suppressHydrationWarning>
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
        <SmoothScroll />
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
