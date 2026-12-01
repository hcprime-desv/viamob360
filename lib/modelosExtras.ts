// CATÁLOGO JUNTADO NO SERVIDOR DO SITE (dono, 01/12/2026) — FONTE ÚNICA em packages/layout/src/sites/modelos/site; copiado
// para lib/modelosExtras.ts do site por scripts/copiar-modelos-site.py (não editar a cópia).
//   padrão (código) + GERAL da P2P Corp (catalogo.json público no Storage do p2pcorp — lido aqui no servidor, sem CORS; a cada
//   5 min) + DO SITE (coleção `modelos_site` do banco do site).
// ON-PREMISE / sem acesso à nossa nuvem: NEXT_PUBLIC_MODELOS_CATALOGO=off (ou o endereço de outro catálogo).
import { lerTodos } from "@/lib/admin/banco";
import {
  COLECAO_MODELOS_SITE, URL_CATALOGO_GERAL, catalogoDosRegistros, catalogoGeralDoJson, juntarCatalogo, type CatalogoExtra,
} from "@/lib/modelosSite";

const urlGeral = () => {
  const v = String(process.env.NEXT_PUBLIC_MODELOS_CATALOGO || "").trim();
  return v === "off" ? "" : v || URL_CATALOGO_GERAL;
};

export async function catalogoGeral(): Promise<CatalogoExtra | null> {
  const u = urlGeral();
  if (!u) return null;
  try {
    const r = await fetch(u, { next: { revalidate: 300 } } as RequestInit);
    return r.ok ? catalogoGeralDoJson(await r.json()) : null;
  } catch {
    return null;
  }
}

export async function catalogoDoSite(): Promise<CatalogoExtra | null> {
  try {
    return catalogoDosRegistros((await lerTodos(COLECAO_MODELOS_SITE)) as any, "site");
  } catch {
    return null;
  }
}

/** Padrão + geral + deste site (o site nunca abre em branco: sem rede, fica só o padrão). */
export async function catalogoCompleto(): Promise<CatalogoExtra> {
  const [geral, site] = await Promise.all([catalogoGeral(), catalogoDoSite()]);
  return juntarCatalogo(geral, site);
}
