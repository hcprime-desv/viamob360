// CÓPIA gerada por scripts/copiar-idioma-site.py — NÃO edite aqui: altere em packages/layout/src/sites/idioma e copie de novo.
// IDIOMAS DOS SITES — kit comum (dono, 03/12/2026: "PT · EN · ES em todos os sites"; fonte única no monorepo:
// packages/layout/src/sites/idioma, copiado para cada site por `python scripts/copiar-idioma-site.py <site>`). TS puro.
// O idioma fica no cookie `idioma-site` (o mesmo do Portal 181 e do chat dos sites); 1ª visita = idioma do navegador.
export type Idioma = "pt" | "en" | "es";
export const IDIOMAS: { id: Idioma; sigla: string; nome: string; html: string }[] = [
  { id: "pt", sigla: "PT", nome: "Português", html: "pt-BR" },
  { id: "en", sigla: "EN", nome: "English", html: "en" },
  { id: "es", sigla: "ES", nome: "Español", html: "es" },
];
export const COOKIE_IDIOMA = "idioma-site";
export const idiomaValido = (v: unknown): v is Idioma => v === "pt" || v === "en" || v === "es";

/** Cookie escolhido > idioma do navegador (Accept-Language) > português. */
export function idiomaDe(cookie: string | undefined | null, acceptLanguage: string | undefined | null): Idioma {
  if (idiomaValido(cookie)) return cookie;
  for (const p of String(acceptLanguage || "").split(",").map((x) => x.trim().slice(0, 2).toLowerCase())) {
    if (p === "pt" || p === "en" || p === "es") return p;
  }
  return "pt";
}
export const htmlLang = (i: Idioma) => IDIOMAS.find((x) => x.id === i)?.html || "pt-BR";

/** Traduções REVISADAS (valem antes da automática): { "texto em português": { en, es } } — cada site completa em
 *  lib/idioma/revisadas.ts. Aqui, as palavras comuns de menu e rodapé. */
export type Revisadas = Record<string, { en?: string; es?: string }>;
export const REVISADAS_COMUNS: Revisadas = {
  "Início": { en: "Home", es: "Inicio" }, "Sobre": { en: "About", es: "Acerca de" }, "Sobre nós": { en: "About us", es: "Sobre nosotros" },
  "Contato": { en: "Contact", es: "Contacto" }, "Fale conosco": { en: "Contact us", es: "Contáctenos" }, "Notícias": { en: "News", es: "Noticias" },
  "Serviços": { en: "Services", es: "Servicios" }, "Soluções": { en: "Solutions", es: "Soluciones" }, "Saiba mais": { en: "Learn more", es: "Saber más" },
  "Ver mais": { en: "See more", es: "Ver más" }, "Ver todos": { en: "See all", es: "Ver todos" }, "Ver todas": { en: "See all", es: "Ver todas" },
  "Entrar": { en: "Sign in", es: "Entrar" }, "Enviar": { en: "Send", es: "Enviar" }, "Buscar": { en: "Search", es: "Buscar" },
  "Baixe o app": { en: "Download the app", es: "Descargue la app" }, "Baixar o app": { en: "Download the app", es: "Descargar la app" },
  "Todos os direitos reservados.": { en: "All rights reserved.", es: "Todos los derechos reservados." },
  "Política de privacidade": { en: "Privacy policy", es: "Política de privacidad" }, "Termos de uso": { en: "Terms of use", es: "Términos de uso" },
  "Perguntas frequentes": { en: "Frequently asked questions", es: "Preguntas frecuentes" }, "Carregando...": { en: "Loading...", es: "Cargando..." },
  "Abrir menu": { en: "Open menu", es: "Abrir menú" }, "Fechar menu": { en: "Close menu", es: "Cerrar menú" }, "Fechar": { en: "Close", es: "Cerrar" },
  "Idioma": { en: "Language", es: "Idioma" },
};
