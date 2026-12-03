import type { Metadata } from "next";
import "./globals.css";
import { Inter, Poppins } from "next/font/google";
import { listarConfiguracao } from "@/lib/data";
import { scriptTemaSite } from "@/components/public/temaSiteScript";
import { fonteDe, scriptPreviaSite, visualDe } from "@/lib/modelosSite";
import { catalogoCompleto } from "@/lib/modelosExtras";
import { lerConfigModelos } from "@/lib/configModelos";
import { idiomaAtual } from "@/lib/idioma/servidor";
import { htmlLang } from "@/lib/idioma/idioma";

// Títulos em Poppins (geométrica pesada, como em site_principal.png); texto em Inter.
const titulo = Poppins({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--fonte-titulo", display: "swap" });
const texto = Inter({ subsets: ["latin"], variable: "--fonte-texto", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const c = await listarConfiguracao();
  return {
    title: { default: c.seoTitulo || c.nomeSite, template: `%s | ${c.nomeSite}` },
    description: c.seoDescricao || c.slogan,
    icons: c.faviconUrl ? { icon: c.faviconUrl } : undefined,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // visual e fontes do /admin → Modelos e fontes (padrão = o visual PRÓPRIO do site; lib/configModelos.ts + lib/modelosExtras.ts)
  const [m, cat] = await Promise.all([lerConfigModelos(), catalogoCompleto()]);
  return (
    <html lang={htmlLang(await idiomaAtual())} className={`${titulo.variable} ${texto.variable}`} data-tema="escuro" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: scriptTemaSite() }} /><script dangerouslySetInnerHTML={{ __html: scriptPreviaSite(cat.visuais, cat.fontes, visualDe(m.escolha.visualSite, cat.visuais).id, fonteDe(m.escolha.fonteSite, cat.fontes)?.id || "") }} /></head>
      <body>{children}</body>
    </html>
  );
}
