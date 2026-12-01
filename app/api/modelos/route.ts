// /api/modelos do SITE (dono, 01/12/2026) — FONTE ÚNICA em packages/layout/src/sites/modelos/site; copiado para
// app/api/modelos/route.ts por scripts/copiar-modelos-site.py (não editar a cópia).
//   GET /api/modelos              → catálogo juntado (padrão + geral + deste site) para o /admin → Modelos e fontes
//   GET /api/modelos?fonte=<id>   → @font-face das fontes enviadas em arquivo
//   GET /api/modelos?arquivo=<u>  → o arquivo da fonte servido pelo próprio site (fonte de outro domínio precisaria de CORS no
//                                   bucket); só Storage do Google e só .woff2/.woff/.ttf/.otf
import { NextResponse } from "next/server";
import { catalogoCompleto } from "@/lib/modelosExtras";
import { cssFontFace, fonteDe } from "@/lib/modelosSite";

export const dynamic = "force-dynamic";

const PERMITIDOS = /^https:\/\/(firebasestorage\.googleapis\.com|storage\.googleapis\.com)\//;
const TIPOS: Record<string, string> = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", otf: "font/otf" };

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;

  const arquivo = q.get("arquivo");
  if (arquivo) {
    if (!PERMITIDOS.test(arquivo)) return new NextResponse("endereço não permitido", { status: 400 });
    const ext = (decodeURIComponent(new URL(arquivo).pathname).split(".").pop() || "").toLowerCase();
    if (!TIPOS[ext]) return new NextResponse("tipo não permitido", { status: 400 });
    const r = await fetch(arquivo);
    if (!r.ok || !r.body) return new NextResponse("não encontrado", { status: 404 });
    return new NextResponse(r.body, { headers: { "content-type": TIPOS[ext], "cache-control": "public, max-age=86400, immutable" } });
  }

  const cat = await catalogoCompleto();
  const fonte = q.get("fonte");
  if (fonte) {
    const f = fonteDe(fonte, cat.fontes);
    if (!f) return new NextResponse("/* fonte não encontrada */", { status: 404, headers: { "content-type": "text/css; charset=utf-8" } });
    const css = cssFontFace(f, (u) => `/api/modelos?arquivo=${encodeURIComponent(u)}`);
    return new NextResponse(css, { headers: { "content-type": "text/css; charset=utf-8", "cache-control": "public, max-age=600" } });
  }
  return NextResponse.json(cat, { headers: { "cache-control": "no-store" } });
}
