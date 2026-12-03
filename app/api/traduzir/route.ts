// CÓPIA gerada por scripts/copiar-idioma-site.py — NÃO edite aqui: altere em packages/layout/src/sites/idioma e copie de novo.
// Rota POST /api/traduzir do site (kit de idiomas; copiado para app/api/traduzir/route.ts). Recebe { para: "en"|"es", textos }
// e devolve { traducoes } na mesma ordem. Claude com a chave ANTHROPIC_API_KEY do SERVIDOR (no Render: variáveis do serviço);
// sem a chave devolve os originais (a página fica em português). Cache em memória do processo — cada frase é paga uma vez por
// reinício; no navegador o visitante ainda guarda as dele (localStorage).
import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { REVISADAS_COMUNS } from "@/lib/idioma/idioma";
import { REVISADAS } from "@/lib/idioma/revisadas";

export const dynamic = "force-dynamic";

const NOME = { en: "English", es: "Spanish" } as const;
const MODELO = process.env.ANTHROPIC_MODELO_TRADUCAO || "claude-haiku-5-5";
const LOTE = 40;
const MAX_TEXTOS = 80;
const MAX_CARACTERES = 40000;
const cache = new Map<string, string>();
let cliente: Anthropic | null = null;
const anthropic = () => (process.env.ANTHROPIC_API_KEY ? (cliente ??= new Anthropic()) : null);

async function lote(textos: string[], para: "en" | "es"): Promise<(string | null)[]> {
  const c = anthropic();
  if (!c || !textos.length) return textos.map(() => null);
  try {
    const r = await c.messages.create({
      model: MODELO,
      max_tokens: 8000,
      system: `You translate pieces of text of a website from Brazilian Portuguese into ${NOME[para]}. Each item is a fragment of the page
(a menu item, a button, a heading, a paragraph or part of one). Rules: keep the meaning and tone; keep leading/trailing punctuation,
emojis, numbers, prices (R$), phone numbers, URLs, e-mails and proper names (people, places, agencies, company and product names such
as names ending in 360) exactly as they are; do not add anything. If an item is already in ${NOME[para]} or has nothing to translate,
return it unchanged. Answer ONLY with a JSON array of strings, same order and length as the input.`,
      messages: [{ role: "user", content: JSON.stringify(textos) }],
    });
    const bloco = r.content.find((b) => b.type === "text");
    const json = String(bloco && "text" in bloco ? bloco.text : "").replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    const lista = JSON.parse(json);
    if (!Array.isArray(lista) || lista.length !== textos.length) throw new Error("resposta fora do formato");
    return lista.map((x) => (typeof x === "string" && x.trim() ? x : null));
  } catch (e) {
    if (textos.length > 1) {
      const meio = Math.ceil(textos.length / 2);
      return [...(await lote(textos.slice(0, meio), para)), ...(await lote(textos.slice(meio), para))];
    }
    console.warn(`Tradução (${para}) falhou:`, (e as Error)?.message || e);
    return [null];
  }
}

export async function POST(req: Request) {
  let corpo: { para?: string; textos?: unknown };
  try { corpo = await req.json(); } catch { return NextResponse.json({ erro: "corpo inválido" }, { status: 400 }); }
  const para = corpo.para === "en" || corpo.para === "es" ? corpo.para : null;
  const textos = Array.isArray(corpo.textos) ? corpo.textos.filter((t): t is string => typeof t === "string").slice(0, MAX_TEXTOS) : [];
  if (!para || !textos.length || textos.join("").length > MAX_CARACTERES) return NextResponse.json({ erro: "pedido inválido" }, { status: 400 });
  const saida = [...textos];
  const faltam: number[] = [];
  textos.forEach((t, i) => {
    const rev = REVISADAS[t]?.[para] || REVISADAS_COMUNS[t]?.[para] || cache.get(`${para}:${t}`);
    if (rev) saida[i] = rev; else faltam.push(i);
  });
  for (let i = 0; i < faltam.length; i += LOTE) {
    const parte = faltam.slice(i, i + LOTE);
    const r = await lote(parte.map((k) => textos[k]), para);
    parte.forEach((k, j) => { if (r[j]) { saida[k] = r[j]!; cache.set(`${para}:${textos[k]}`, r[j]!); } });
  }
  if (cache.size > 50000) cache.clear();
  return NextResponse.json({ traducoes: saida });
}
