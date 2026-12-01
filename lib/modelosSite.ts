// CATÁLOGO DE MODELOS E FONTES DOS SITES (dono, 01/12/2026) — FONTE ÚNICA no monorepo. Sites WHITE-LABEL: cada cliente escolhe,
// SEM build, no /admin → "Modelos e fontes":
//   • LAYOUT do site → próprio de cada site (lib/layoutsHome.ts do site);
//   • VISUAL (cores, cantos, cartões, fontes do modelo) e FONTES (títulos + texto) → de TRÊS lugares, juntados por juntarCatalogo:
//       padrão  = os 7 modelos do Builder360 (pasta `visuais/<id>`) e os pares de fontes daqui — vêm no código do site;
//       geral   = o CATÁLOGO DA P2P CORP, cadastrado no admsite360 → arquivo público `modelos-site/catalogo.json` no Storage do
//                 projeto p2pcorp (URL_CATALOGO_GERAL) — todos os sites que rodam na nossa nuvem enxergam;
//       site    = os modelos que o designer DO CLIENTE carregou no /admin do próprio site (coleção `modelos_site` do banco do site)
//                 — só aquele site; é o que vale no ON-PREMISE (sem acesso à nossa nuvem).
// Só entram CSS, fontes e imagens — nunca HTML nem JavaScript do cliente. O CSS enviado passa por limparCss + prepararCssVisual
// (tudo dentro do wrapper `.site-modelo` — ESCOPO — que cada site põe SÓ nas páginas públicas, com display:contents: o /admin
// não muda e o visual próprio do site também não, enquanto ele não escolher outro; "feito para claro/escuro" prende as cores).
// `python scripts/copiar-modelos-site.py <site>` copia este arquivo (lib/modelosSite.ts), a tela do /admin e os CSS/capas padrão.
// TS puro, sem import.

export type OrigemModelo = "padrao" | "geral" | "site";
export type FeitoPara = "claro" | "escuro" | "ambos";
/** Classe do wrapper das páginas públicas onde o CSS dos modelos vale (neutra: não traz estilo nenhum). */
export const ESCOPO = ".site-modelo";

export interface VisualSite {
  id: string; nome: string; categoria: string; ordem: number; descricao: string;
  cores: string[];            // [principal (--blue), destaque (--green), escura (--navy)]
  google_fonts: string | null;
  tema_recomendado: "claro" | "escuro";
  origem?: OrigemModelo;      // ausente = padrão
  css_url?: string;           // geral/site: o CSS já preparado (Storage)
  capa_url?: string | null;   // geral/site: imagem do cartão
  registro_id?: string;       // geral/site: id do registro (para excluir)
}

export interface ArquivoFonte { familia: string; url: string; peso?: string; estilo?: "normal" | "italic" }
export interface FonteSite {
  id: string; nome: string; titulo: string; texto: string; google_fonts: string; estilo: string;
  origem?: OrigemModelo;
  arquivos?: ArquivoFonte[];  // fontes enviadas em arquivo (.woff2/.woff/.ttf) — @font-face gerado pelo site
  registro_id?: string;
}
export interface CatalogoExtra { visuais: VisualSite[]; fontes: FonteSite[] }

export const VISUAIS_SITE: VisualSite[] = [
  // O PADRÃO DE CADA SITE (dono, 01/12/2026: "cada site é de um segmento — os padrões têm que ficar"): sem CSS nenhum = o visual
  // próprio do site. Nome/imagem/cores vêm do site (VISUAL_DO_SITE em lib/layoutsHome.ts: Padrão Disque Denúncia, Mobilidade...).
  { id: "proprio", nome: "Padrão do site", categoria: "Padrões", ordem: 0, tema_recomendado: "escuro",
    descricao: "O visual próprio deste site — fica assim até você escolher outro.", cores: [], google_fonts: null },
  // PADRÃO GLOBAL = o visual do p2pcorp.com.br (base de todos os sites da P2P Corp): leva as cores e as fontes dele.
  { id: "corporativo", nome: "Padrão Global", categoria: "Padrões", ordem: 1, tema_recomendado: "escuro",
    descricao: "O visual do p2pcorp.com.br, base de todos os sites da P2P Corp: azul e verde, Poppins + Inter.",
    cores: ["#0b5cd5", "#12b886", "#0b1f3a"], google_fonts: "https://fonts.googleapis.com/css2?family=Poppins:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap" },
  { id: "clinica", nome: "Clínica e saúde", categoria: "Saúde e bem-estar", ordem: 2, tema_recomendado: "claro",
    descricao: "Verde-água e âmbar, títulos com serifa, cantos bem arredondados e botões em pílula.",
    cores: ["#0f9d94", "#f59f0b", "#0b3b3a"], google_fonts: "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Nunito+Sans:wght@400;600;700;800&display=swap" },
  { id: "restaurante", nome: "Restaurante", categoria: "Gastronomia", ordem: 3, tema_recomendado: "claro",
    descricao: "Fundo creme, banner escuro e títulos clássicos (Playfair Display + Lato), cantos retos.",
    cores: ["#c2410c", "#d4a017", "#1c1410"], google_fonts: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Lato:wght@400;700;900&display=swap" },
  { id: "tecnologia", nome: "Tecnologia (escuro)", categoria: "Tecnologia e startups", ordem: 4, tema_recomendado: "escuro",
    descricao: "Tema escuro com violeta e ciano, títulos em degradê e cartões de vidro. Space Grotesk + Inter.",
    cores: ["#7c3aed", "#06b6d4", "#070b1f"], google_fonts: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap" },
  { id: "marketplace", nome: "Marketplace", categoria: "Comércio e vendas", ordem: 5, tema_recomendado: "claro",
    descricao: "Laranja e verde, fonte Outfit, cartões com fotos em destaque.",
    cores: ["#ea580c", "#16a34a", "#1f2937"], google_fonts: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" },
  { id: "loja", nome: "Loja online", categoria: "Comércio e vendas", ordem: 6, tema_recomendado: "claro",
    descricao: "Elegante, cantos retos, rosa e dourado. Cormorant Garamond + Manrope.",
    cores: ["#b4536a", "#c8963e", "#2a1f24"], google_fonts: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,600&family=Manrope:wght@400;500;600;700;800&display=swap" },
  { id: "revista", nome: "Revista eletrônica", categoria: "Revistas Eletrônicas", ordem: 1, tema_recomendado: "claro",
    descricao: "Serifada, vermelho e creme, cara de jornal. Fraunces + Source Sans 3.",
    cores: ["#c92a2a", "#f2b705", "#14141f"], google_fonts: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;0,9..144,800;1,9..144,600&family=Source+Sans+3:wght@400;600;700&display=swap" },
];


const g = (familias: string) => `https://fonts.googleapis.com/css2?${familias}&display=swap`;
export const FONTES_SITE: FonteSite[] = [
  { id: "poppins-inter", nome: "Poppins + Inter", titulo: '"Poppins", "Segoe UI", sans-serif', texto: '"Inter", "Segoe UI", sans-serif', estilo: "Moderna e limpa (a dos sites da P2P Corp)",
    google_fonts: g("family=Poppins:wght@600;700;800&family=Inter:wght@400;500;600;700") },
  { id: "montserrat-opensans", nome: "Montserrat + Open Sans", titulo: '"Montserrat", sans-serif', texto: '"Open Sans", sans-serif', estilo: "Institucional, muito legível",
    google_fonts: g("family=Montserrat:wght@600;700;800&family=Open+Sans:wght@400;600;700") },
  { id: "ibmplex", nome: "IBM Plex Sans", titulo: '"IBM Plex Sans", sans-serif', texto: '"IBM Plex Sans", sans-serif', estilo: "Técnica e sóbria (a dos painéis)",
    google_fonts: g("family=IBM+Plex+Sans:wght@400;500;600;700") },
  { id: "roboto", nome: "Roboto Slab + Roboto", titulo: '"Roboto Slab", serif', texto: '"Roboto", sans-serif', estilo: "Títulos firmes, cara de órgão público",
    google_fonts: g("family=Roboto+Slab:wght@600;700;800&family=Roboto:wght@400;500;700") },
  { id: "lexend", nome: "Lexend", titulo: '"Lexend", sans-serif', texto: '"Lexend", sans-serif', estilo: "Feita para leitura fácil",
    google_fonts: g("family=Lexend:wght@400;500;600;700;800") },
  { id: "raleway-lato", nome: "Raleway + Lato", titulo: '"Raleway", sans-serif', texto: '"Lato", sans-serif', estilo: "Leve e elegante",
    google_fonts: g("family=Raleway:wght@600;700;800&family=Lato:wght@400;700") },
  { id: "spacegrotesk-inter", nome: "Space Grotesk + Inter", titulo: '"Space Grotesk", sans-serif', texto: '"Inter", sans-serif', estilo: "Tecnologia (modelo Tecnologia)",
    google_fonts: g("family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700") },
  { id: "outfit", nome: "Outfit", titulo: '"Outfit", sans-serif', texto: '"Outfit", sans-serif', estilo: "Arredondada e amigável (modelo Marketplace)",
    google_fonts: g("family=Outfit:wght@400;500;600;700;800") },
  { id: "dmserif-nunito", nome: "DM Serif Display + Nunito Sans", titulo: '"DM Serif Display", Georgia, serif', texto: '"Nunito Sans", sans-serif', estilo: "Serifa suave (modelo Clínica)",
    google_fonts: g("family=DM+Serif+Display:ital@0;1&family=Nunito+Sans:wght@400;600;700;800") },
  { id: "playfair-lato", nome: "Playfair Display + Lato", titulo: '"Playfair Display", Georgia, serif', texto: '"Lato", sans-serif', estilo: "Clássica (modelo Restaurante)",
    google_fonts: g("family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Lato:wght@400;700;900") },
  { id: "fraunces-source", nome: "Fraunces + Source Sans 3", titulo: '"Fraunces", Georgia, serif', texto: '"Source Sans 3", sans-serif', estilo: "Jornal e revista (modelo Revista)",
    google_fonts: g("family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;0,9..144,800;1,9..144,600&family=Source+Sans+3:wght@400;600;700") },
  { id: "cormorant-manrope", nome: "Cormorant Garamond + Manrope", titulo: '"Cormorant Garamond", Georgia, serif', texto: '"Manrope", sans-serif', estilo: "Sofisticada (modelo Loja)",
    google_fonts: g("family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,600&family=Manrope:wght@400;500;600;700;800") },
];


export const VISUAL_PADRAO = "proprio";
/** Arquivo público do catálogo geral (admsite360 grava; os sites leem no servidor — sem CORS). */
export const CAMINHO_CATALOGO_GERAL = "modelos-site/catalogo.json";
export const URL_CATALOGO_GERAL = "https://firebasestorage.googleapis.com/v0/b/p2pcorp-8ddfe.firebasestorage.app/o/modelos-site%2Fcatalogo.json?alt=media";

/** Padrão + geral + do site (o mesmo id não se repete: vale o primeiro). */
export function juntarCatalogo(...extras: (Partial<CatalogoExtra> | null | undefined)[]): CatalogoExtra {
  const visuais: VisualSite[] = VISUAIS_SITE.map((v) => ({ ...v, origem: "padrao" as OrigemModelo }));
  const fontes: FonteSite[] = FONTES_SITE.map((f) => ({ ...f, origem: "padrao" as OrigemModelo }));
  for (const e of extras) {
    for (const v of e?.visuais ?? []) if (v?.id && !visuais.some((x) => x.id === v.id)) visuais.push(v);
    for (const f of e?.fontes ?? []) if (f?.id && !fontes.some((x) => x.id === f.id)) fontes.push(f);
  }
  return { visuais, fontes };
}

export const visualDe = (id: unknown, lista: VisualSite[] = VISUAIS_SITE): VisualSite =>
  lista.find((v) => v.id === id) || VISUAIS_SITE.find((v) => v.id === VISUAL_PADRAO)!;
export const categoriasVisuais = (lista: VisualSite[] = VISUAIS_SITE) =>
  [...new Set([...lista].sort((a, b) => a.categoria.localeCompare(b.categoria, "pt-BR") || a.ordem - b.ordem).map((v) => v.categoria))];
export const cssDoVisual = (v: VisualSite | string) => (typeof v === "string" ? `/modelos/visuais/${v}.css` : v.css_url || `/modelos/visuais/${v.id}.css`);
export const capaDoVisual = (v: VisualSite | string) => {
  const id = typeof v === "string" ? v : v.id;
  if (id === "proprio") return "/modelos/padrao.jpg";
  return typeof v !== "string" && v.origem && v.origem !== "padrao" ? v.capa_url || null : `/modelos/visuais/${id}.jpg`;
};

/** "" = as fontes do visual escolhido */
export const fonteDe = (id: unknown, lista: FonteSite[] = FONTES_SITE): FonteSite | null => lista.find((f) => f.id === id) || null;
/** Folha de estilo que carrega a fonte: Google Fonts ou o @font-face gerado pelo site (rota /api/modelos?fonte=). */
export const urlCssFonte = (f: FonteSite) => (f.arquivos?.length ? `/api/modelos?fonte=${encodeURIComponent(f.id)}` : f.google_fonts || "data:text/css,");

// ── segurança: nome de família e pilha de fontes só com letras, números, espaço, aspas, vírgula, ponto, hífen ──────
export const familiaSegura = (s: unknown) => String(s ?? "").replace(/[^\p{L}\p{N} _-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 60);
const pilhaSegura = (s: string) => (/^[\p{L}\p{N} "',._-]{1,200}$/u.test(s) ? s : "");
export const pilhaDaFamilia = (familia: string, serifa = false) =>
  `"${familiaSegura(familia)}", ${serifa ? "Georgia, serif" : '"Segoe UI", sans-serif'}`;

/** CSS que fixa as fontes escolhidas (dentro do ESCOPO do site; vence o do visual) */
export const cssDaFonte = (f: FonteSite | null) => {
  if (!f) return "";
  const t = pilhaSegura(f.titulo), x = pilhaSegura(f.texto);
  return t && x ? `html:root ${ESCOPO}{--fonte-titulo:${t};--fonte-texto:${x}}` : "";
};

/** @font-face das fontes enviadas em arquivo; `endereco` troca a URL (o site serve pela própria rota, sem CORS). */
export function cssFontFace(f: FonteSite, endereco: (url: string) => string = (u) => u): string {
  return (f.arquivos ?? []).filter((a) => /^https:\/\//.test(a.url)).map((a) =>
    `@font-face{font-family:"${familiaSegura(a.familia)}";src:url("${endereco(a.url).replace(/["\\]/g, "")}");font-weight:${/^\d{3}( \d{3})?$/.test(a.peso || "") ? a.peso : "100 900"};font-style:${a.estilo === "italic" ? "italic" : "normal"};font-display:swap}`).join("\n");
}

// ── CSS enviado pelo designer ──────────────────────────────────────────────────────────────────────────────────────
/** Tira o que não é visual: @import, expression(), javascript:, behavior, -moz-binding e qualquer "<" (nada de HTML). */
export function limparCss(css: string): string {
  return String(css || "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@import[^;]*;/gi, "")
    .replace(/<\/?[a-z!][^>]*>?/gi, "")
    .replace(/[<]/g, "")
    .replace(/expression\s*\(/gi, "(")
    .replace(/javascript\s*:/gi, "")
    .replace(/(behavior|-moz-binding)\s*:[^;}]*;?/gi, "")
    .slice(0, 300_000);
}

const PROP_COR = /(color|background|shadow|fill|stroke|^border(?!-radius|-width|-style)|outline|filter)/i;
const VALOR_COR = /(#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|color-mix|transparent|\bwhite\b|\bblack\b|var\(--(blue|green|navy|ink|muted|tinta|line|bg|sup|fundo|texto|danger|cor|destaque|escura))/i;
const ehCor = (decl: string) => {
  const i = decl.indexOf(":"); const prop = decl.slice(0, i).trim(); const valor = decl.slice(i + 1);
  return prop.startsWith("--") ? VALOR_COR.test(valor) : PROP_COR.test(prop);
};
function blocos(css: string): [string, string][] {
  const saida: [string, string][] = []; let i = 0;
  while (i < css.length) {
    const a = css.indexOf("{", i); if (a < 0) break;
    let nivel = 1, j = a + 1;
    while (j < css.length && nivel) { if (css[j] === "{") nivel++; else if (css[j] === "}") nivel--; j++; }
    saida.push([css.slice(i, a).trim(), css.slice(a + 1, j - 1)]); i = j;
  }
  return saida;
}
function prefixar(sel: string, pre: string): string {
  return sel.split(",").map((x) => x.trim()).filter(Boolean).map((s0) => {
    const s = s0.replace(/^html(:root)?\s*/, "");
    if (!s || s === ":root" || s === "body") return `${pre}${ESCOPO}`;
    if (/^\.tema\b/.test(s)) return `${pre}${ESCOPO}${s.slice(5)}`;
    if (s.startsWith(ESCOPO)) return `${pre}${s}`;
    return `${pre}${ESCOPO} ${s}`;
  }).join(", ");
}
function converter(css: string, para: FeitoPara): string {
  const pre = para === "ambos" ? "" : `html[data-tema="${para}"] `;
  const out: string[] = [];
  for (const [sel, corpo] of blocos(css)) {
    if (!sel) continue;
    if (sel.startsWith("@font-face")) { out.push(`${sel} {${corpo}}`); continue; }
    if (sel.startsWith("@")) { out.push(`${sel} {\n${converter(corpo, para)}}`); continue; }
    if (sel.includes("data-tema")) {
      const sels = sel.split(",").map((x) => x.trim()).map((x) => {
        const m = x.match(/^(html\[data-tema="[a-z]+"\])\s*(.*)$/); const cab = m ? m[1] : ""; let resto = (m ? m[2] : x).trim();
        if (resto === "body") resto = "";
        if (/^\.tema\b/.test(resto)) resto = ESCOPO + resto.slice(5);
        return resto.startsWith(ESCOPO) ? `${cab} ${resto}`.trim() : `${cab} ${ESCOPO}${resto ? " " + resto : ""}`.trim();
      });
      out.push(`${sels.join(", ")} { ${corpo.trim()} }`); continue;
    }
    const decls = corpo.split(";").map((d) => d.trim()).filter((d) => d.includes(":"));
    const neutras = para === "ambos" ? decls : decls.filter((d) => !ehCor(d));
    const cores = para === "ambos" ? [] : decls.filter(ehCor);
    // ":root " = um pouco mais forte que as regras do site (html[data-tema=...] .x), para o CSS do designer valer
    if (neutras.length) out.push(`${prefixar(sel, ":root ")} { ${neutras.join("; ")}; }`);
    if (cores.length) out.push(`${prefixar(sel, pre)} { ${cores.join("; ")}; }`);
  }
  return out.join("\n") + "\n";
}
/** CSS do designer → CSS do site: limpo, dentro do ESCOPO (o /admin não muda) e, se "feito para" um tema, cores só nele. */
export const prepararCssVisual = (css: string, para: FeitoPara) => converter(limparCss(css), para);

// ── cadastro de um modelo novo (admsite360 e /admin do site) ────────────────────────────────────────────────────────
export const slugModelo = (s: string) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const COR = /^#[0-9a-f]{6}$/i;
export function problemaVisual(v: { nome?: string; categoria?: string; cores?: string[]; css?: string }): string | null {
  if (!String(v.nome || "").trim()) return "Dê um nome ao visual.";
  if (!String(v.categoria || "").trim()) return "Informe a categoria (ex.: Empresas e governo).";
  if (!v.cores || v.cores.length !== 3 || !v.cores.every((c) => COR.test(c))) return "Escolha as 3 cores (principal, destaque e escura).";
  if (!limparCss(v.css || "").includes("{")) return "Envie o arquivo .css (ou cole o CSS) do visual.";
  return null;
}
export function problemaFonte(f: { nome?: string; tituloFamilia?: string; textoFamilia?: string; google_fonts?: string; arquivos?: ArquivoFonte[] }): string | null {
  if (!String(f.nome || "").trim()) return "Dê um nome à fonte.";
  if (!familiaSegura(f.tituloFamilia) || !familiaSegura(f.textoFamilia)) return "Informe o nome da família dos títulos e a do texto.";
  const google = String(f.google_fonts || "").trim();
  if (google && !/^https:\/\/fonts\.googleapis\.com\/css2?\?/.test(google)) return "O link deve ser do Google Fonts (https://fonts.googleapis.com/css2?...).";
  if (!google && !(f.arquivos ?? []).length) return "Cole o link do Google Fonts ou envie os arquivos da fonte (.woff2, .woff ou .ttf).";
  return null;
}

/**
 * Script do <head> que APLICA o visual e as fontes (dono, 01/12/2026). Escreve com document.write — durante a leitura da
 * página, então o CSS bloqueia a pintura como um <link> normal (sem piscar) — os elementos <link id="css-visual">,
 * <link id="fontes-visual">, <link id="fontes-escolha"> e <style id="fonte-site">. NÃO são desenhados pelo React: o React 19
 * trata <link rel="stylesheet"> como recurso e acusava erro de hidratação quando a prévia trocava o endereço (e desfazia).
 * Vale o SALVO na Configuração ou a PRÉVIA do /admin (?visual=, ?fonte= — guardada NA ABA em sessionStorage; ?previa=sair
 * limpa). Recebe o catálogo JUNTADO (padrão + geral + do site).
 */
export function scriptPreviaSite(visuais: VisualSite[] = VISUAIS_SITE, fontes: FonteSite[] = FONTES_SITE, visualSalvo = VISUAL_PADRAO, fonteSalva = ""): string {
  const V = Object.fromEntries(visuais.map((v) => [v.id, [cssDoVisual(v), v.google_fonts || ""]]));
  const F = Object.fromEntries(fontes.map((f) => [f.id, [f.arquivos?.length || f.google_fonts ? urlCssFonte(f) : "", cssDaFonte(f)]]));
  const json = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");
  return `(function(){var V=${json(V)},F=${json(F)},v=${json(visualSalvo)},f=${json(fonteSalva || "")},d=document;
try{var q=new URLSearchParams(location.search),S=sessionStorage;
if(q.get("previa")==="sair"){S.removeItem("previa-visual");S.removeItem("previa-fonte");S.removeItem("previa-layout");}
else{var pv=q.get("visual")||S.getItem("previa-visual"),pf=q.get("fonte")||S.getItem("previa-fonte");
if(q.get("visual"))S.setItem("previa-visual",q.get("visual"));if(q.get("fonte"))S.setItem("previa-fonte",q.get("fonte"));
if(pv&&V.hasOwnProperty(pv))v=pv;if(pf==="visual")f="";else if(pf&&F[pf])f=pf;}}catch(e){}
if(!V[v])v=${json(VISUAL_PADRAO)};
var a=function(u){return String(u).replace(/"/g,"%22").replace(/</g,"%3C")},h="";
h+='<link id="css-visual" rel="stylesheet" href="'+a(V[v][0])+'">';
if(V[v][1])h+='<link id="fontes-visual" rel="stylesheet" href="'+a(V[v][1])+'">';
if(f&&F[f]){if(F[f][0])h+='<link id="fontes-escolha" rel="stylesheet" href="'+a(F[f][0])+'">';h+='<style id="fonte-site">'+String(F[f][1]).replace(/</g,"")+'</style>';}
d.write(h);})();`;
}

// ── registro gravado (coleção `modelos_site` do site, ou a do catálogo geral no admsite360) → modelo ────────────────
/** Coleção dos modelos próprios do site (banco do site) e a do catálogo geral (tenant do admsite360). */
export const COLECAO_MODELOS_SITE = "modelos_site";
export const COLECAO_CATALOGO_GERAL = "modelos_site_catalogo";

export interface RegistroModelo {
  id?: string; codigo?: string; tipo: "visual" | "fonte"; ativo?: boolean; nome: string; descricao?: string;
  // visual
  categoria?: string; cores?: string[]; tema_recomendado?: "claro" | "escuro"; feito_para?: FeitoPara;
  css_url?: string; capa_url?: string | null; google_fonts?: string | null;
  // fonte
  estilo?: string; titulo?: string; texto?: string; arquivos?: ArquivoFonte[];
}

export function catalogoDosRegistros(registros: RegistroModelo[], origem: OrigemModelo): CatalogoExtra {
  const ativos = (registros || []).filter((r) => r && r.ativo !== false && r.codigo);
  return {
    visuais: ativos.filter((r) => r.tipo === "visual" && r.css_url).map((r, i) => ({
      id: r.codigo!, nome: r.nome, categoria: r.categoria || "Outros", ordem: 100 + i, descricao: r.descricao || "",
      cores: (r.cores || []).slice(0, 3), google_fonts: r.google_fonts || null, tema_recomendado: r.tema_recomendado === "claro" ? "claro" : "escuro",
      origem, css_url: r.css_url, capa_url: r.capa_url || null, registro_id: r.id,
    })),
    fontes: ativos.filter((r) => r.tipo === "fonte").map((r) => ({
      id: r.codigo!, nome: r.nome, titulo: r.titulo || "", texto: r.texto || "", google_fonts: r.google_fonts || "", estilo: r.descricao || r.estilo || "",
      origem, arquivos: r.arquivos?.length ? r.arquivos : undefined, registro_id: r.id,
    })),
  };
}

/** Catálogo geral publicado (catalogo.json) → modelos com origem "geral". */
export function catalogoGeralDoJson(j: any): CatalogoExtra {
  const lista = (x: any) => (Array.isArray(x) ? x : []);
  return {
    visuais: lista(j?.visuais).filter((v: any) => v?.id && v?.css_url).map((v: any) => ({ ...v, origem: "geral" as OrigemModelo })),
    fontes: lista(j?.fontes).filter((f: any) => f?.id).map((f: any) => ({ ...f, origem: "geral" as OrigemModelo })),
  };
}
