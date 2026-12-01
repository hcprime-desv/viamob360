// ONDE O SITE GUARDA A ESCOLHA DE MODELOS (layout, visual, fontes) — sites no padrão do admsite360: coleção `configuracoes_site`,
// registro ATIVO (sem ativo, o primeiro), campos snake_case `layout_home`, `visual_site`, `fonte_site` e as cores `cor_primaria`,
// `cor_destaque`, `cor_escura`, `tema_site`. Copiado para lib/configModelos.ts por scripts/copiar-modelos-site.py SÓ se o site
// ainda não tiver um (o site pode ajustar). Funciona no navegador e no servidor.
import { alterar, criar, lerTodos } from "@/lib/admin/banco";

export type EscolhaModelos = { layoutHome: string; visualSite: string; fonteSite: string };
const COLECAO = "configuracoes_site";

async function registroAtivo(): Promise<any | null> {
  const lista = await lerTodos(COLECAO);
  return lista.find((x: any) => x.status === "ativo") ?? lista[0] ?? null;
}

/** Escolha salva (campos ausentes = o padrão do site). */
export async function lerConfigModelos(): Promise<{ escolha: Partial<EscolhaModelos>; original: any }> {
  try {
    const r = await registroAtivo();
    return { escolha: { layoutHome: r?.layout_home || "", visualSite: r?.visual_site || "", fonteSite: r?.fonte_site || "" }, original: r };
  } catch {
    return { escolha: {}, original: null };
  }
}

/** Grava a escolha (e, se pedido, as cores e o tema do modelo). */
export async function gravarConfigModelos(e: EscolhaModelos, cores?: { principal: string; destaque: string; escura: string; tema: "claro" | "escuro" }) {
  const dados: Record<string, any> = { layout_home: e.layoutHome, visual_site: e.visualSite, fonte_site: e.fonteSite };
  if (cores) Object.assign(dados, { cor_primaria: cores.principal, cor_destaque: cores.destaque, cor_escura: cores.escura, tema_site: cores.tema });
  const r = await registroAtivo();
  if (r?.id) await alterar(COLECAO, String(r.id), dados);
  else await criar(COLECAO, { ...dados, status: "ativo" });
  return dados;
}
