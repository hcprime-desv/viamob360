"use client";
// /admin → MODELOS E FONTES (dono, 01/12/2026 — FONTE ÚNICA: packages/layout/src/sites/modelos; copiada para o site por
// scripts/copiar-modelos-site.py). Site WHITE-LABEL: cada órgão/cliente escolhe, sem build, no estilo da escolha de modelo
// do Builder360 (capa, categorias, "👁 Ver no site"):
//   1. LAYOUT do site — menu/moldura de todas as páginas públicas + página inicial (lib/layoutsHome.ts do site);
//   2. VISUAL — os do Builder360 + o CATÁLOGO GERAL da P2P Corp (admsite360) + os DESTE SITE, por categoria — com a opção de
//      trazer as CORES e o TEMA recomendado do modelo;
//   3. FONTES (títulos + texto), com a amostra na própria fonte.
// "Carregar visual ou fonte" (FormModeloSite): o designer do cliente envia CSS/imagem/fontes → Storage do site + coleção
// `modelos_site` (só este site). O catálogo juntado vem da rota /api/modelos do site (lê o geral no servidor, sem CORS).
// "Ver no site" abre o site em outra aba com ?layout=&visual=&fonte= (prévia de verdade, nada é salvo).
// Onde grava a escolha (e, se pedido, as cores/tema do modelo) = lib/configModelos.ts do site (adaptador: configuracoes_site do
// admsite360 ou configuracoes/geral). O VISUAL PADRÃO de cada site é o PRÓPRIO dele (dono: "cada site é de um segmento") —
// VISUAL_DO_SITE em lib/layoutsHome.ts dá o nome/imagem/cores; nada muda até alguém escolher outro.
import { useEffect, useMemo, useState } from "react";
import { Check, Eye, Plus, Save, Trash2 } from "lucide-react";
import { gravarConfigModelos, lerConfigModelos } from "@/lib/configModelos";
import { registrarAuditoria } from "@/lib/admin/sessao";
import { renovarSite } from "@/app/admin/acoes";
import { Protegido, useAdmin, useTituloAdmin } from "@/components/admin/AdminShell";
import { PERMISSAO_MODELOS } from "@/lib/admin/site";
import { criar, excluir, subirArquivo } from "@/lib/admin/banco";
import FormModeloSite from "@/components/admin/FormModeloSite";
import {
  COLECAO_MODELOS_SITE, VISUAL_PADRAO, capaDoVisual, categoriasVisuais, juntarCatalogo, urlCssFonte, visualDe, type CatalogoExtra, type OrigemModelo,
} from "@/lib/modelosSite";
import { LAYOUTS_HOME, LAYOUT_PADRAO, VISUAL_DO_SITE } from "@/lib/layoutsHome";

type Escolha = { layoutHome: string; visualSite: string; fonteSite: string };

const ESTILO = `
.mds-filtros{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}
.mds-filtro{border:1px solid var(--line);background:transparent;color:inherit;border-radius:7px;padding:5px 12px;font-size:13px;cursor:pointer}
.mds-filtro.ativo{background:var(--blue,#075fd7);border-color:var(--blue,#075fd7);color:#fff}
.mds-cat{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.7;margin:14px 0 8px}
.mds-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.mds-cartao{display:flex;flex-direction:column;border:2px solid var(--line);border-radius:10px;overflow:hidden;cursor:pointer;background:var(--sup,transparent);transition:border-color .15s,box-shadow .15s;text-align:left;color:inherit;padding:0}
.mds-cartao:hover{border-color:color-mix(in srgb,var(--blue,#075fd7) 55%,var(--line))}
.mds-cartao.ativo{border-color:var(--blue,#075fd7);box-shadow:0 0 0 3px color-mix(in srgb,var(--blue,#075fd7) 25%,transparent)}
.mds-capa{aspect-ratio:720/500;background:#1b2740;overflow:hidden}
.mds-capa img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.mds-corpo{padding:10px 12px 12px;display:flex;flex-direction:column;gap:6px;flex:1}
.mds-nome{display:flex;align-items:center;gap:6px;font-weight:700}
.mds-selo{margin-left:auto;display:inline-flex;align-items:center;gap:4px;font-size:11px;background:var(--blue,#075fd7);color:#fff;border-radius:7px;padding:2px 8px}
.mds-desc{font-size:12.5px;opacity:.75;flex:1;line-height:1.45}
.mds-rodape{display:flex;align-items:center;gap:6px;margin-top:4px}
.mds-cor{width:14px;height:14px;border-radius:50%;border:1px solid rgba(127,127,127,.35)}
.mds-ver{margin-left:auto;font-size:12px;display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:7px;border:1px solid var(--blue,#075fd7);color:var(--blue,#075fd7);text-decoration:none}
.mds-fonte{padding:16px;gap:4px}
.mds-amostra-t{font-size:26px;line-height:1.15;font-weight:700}
.mds-amostra-p{font-size:14px;opacity:.8;line-height:1.5}
.mds-barra{position:sticky;bottom:0;z-index:5;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 16px;border:1px solid var(--line);border-radius:10px;background:var(--sup,#fff);box-shadow:0 -6px 20px rgba(0,0,0,.12)}
.mds-barra small{opacity:.75}
.mds-opcao{display:flex;gap:8px;align-items:flex-start;font-size:13px;margin-top:12px}
.mds-origem{font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border-radius:7px;padding:2px 7px;background:color-mix(in srgb,var(--green,#07a958) 18%,transparent);color:var(--green,#07a958)}
.mds-origem.geral{background:color-mix(in srgb,var(--blue,#075fd7) 18%,transparent);color:var(--blue,#075fd7)}
.mds-excluir{border:0;background:transparent;color:#e3293c;cursor:pointer;padding:2px;display:inline-flex}
.mds-carregar{display:inline-flex;align-items:center;gap:6px;border:1px dashed var(--blue,#075fd7);color:var(--blue,#075fd7);background:transparent;border-radius:7px;padding:7px 14px;font-weight:600;cursor:pointer}
.mds-cab{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.mds-cab h2{margin-right:auto}
`;

const ROTULO_ORIGEM: Record<string, string> = { geral: "Catálogo P2P", site: "Deste site" };

function Cartao({ ativo, aoEscolher, imagem, nome, descricao, cores, verHref, origem, aoExcluir, children }: {
  ativo: boolean; aoEscolher: () => void; imagem?: string | null; nome: string; descricao?: string; cores?: string[]; verHref?: string;
  origem?: OrigemModelo; aoExcluir?: () => void; children?: React.ReactNode;
}) {
  return (
    <div role="button" tabIndex={0} aria-pressed={ativo} className={`mds-cartao${ativo ? " ativo" : ""}${children ? " mds-fonte" : ""}`} onClick={aoEscolher}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); aoEscolher(); } }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {imagem ? <div className="mds-capa"><img src={imagem} alt={`Imagem do modelo ${nome}`} loading="lazy" /></div>
        : !children && cores?.length ? <div className="mds-capa" style={{ background: `linear-gradient(135deg, ${cores[2] || "#0b1f45"} 0 45%, ${cores[0]} 45% 75%, ${cores[1] || cores[0]} 75%)` }} /> : null}
      {children}
      <div className="mds-corpo" style={children ? { padding: 0 } : undefined}>
        <div className="mds-nome">{nome}{origem && origem !== "padrao" && <span className={`mds-origem ${origem}`}>{ROTULO_ORIGEM[origem]}</span>}
          {ativo && <span className="mds-selo"><Check size={12} /> Escolhido</span>}
          {aoExcluir && !ativo && <button type="button" className="mds-excluir" title="Excluir este modelo" onClick={(ev) => { ev.stopPropagation(); aoExcluir(); }}><Trash2 size={14} /></button>}
        </div>
        {descricao && <div className="mds-desc">{descricao}</div>}
        <div className="mds-rodape">
          {cores?.map((c) => <span key={c} className="mds-cor" title={c} style={{ background: c }} />)}
          {verHref && <a className="mds-ver" href={verHref} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}><Eye size={13} /> Ver no site</a>}
        </div>
      </div>
    </div>
  );
}

function Tela() {
  const { sessao, avisar } = useAdmin();
  const [original, setOriginal] = useState<Record<string, any> | null | undefined>(undefined);
  const [e, setE] = useState<Escolha>({ layoutHome: LAYOUT_PADRAO, visualSite: VISUAL_PADRAO, fonteSite: "" });
  const [usarCores, setUsarCores] = useState(false);
  const [categoria, setCategoria] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [cat, setCat] = useState<CatalogoExtra>(() => juntarCatalogo());
  const [carregando, setCarregando] = useState(false);
  // catálogo juntado (padrão + geral da P2P Corp + deste site) — rota do próprio site
  const recarregar = () => fetch("/api/modelos", { cache: "no-store" }).then((r) => r.json()).then((j) => { if (j?.visuais) setCat(j); }).catch(() => {});
  useEffect(() => { recarregar(); }, []);

  const [salvo, setSalvo] = useState<Escolha>({ layoutHome: LAYOUT_PADRAO, visualSite: VISUAL_PADRAO, fonteSite: "" });
  useEffect(() => {
    lerConfigModelos().then(({ escolha, original: o }) => {
      const x = { layoutHome: escolha.layoutHome || LAYOUT_PADRAO, visualSite: escolha.visualSite || VISUAL_PADRAO, fonteSite: escolha.fonteSite || "" };
      setOriginal(o || {}); setE(x); setSalvo(x);
    }).catch(() => setOriginal({}));
  }, []);

  // carrega as fontes do catálogo para as amostras
  useEffect(() => {
    const links = cat.fontes.map((f) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = urlCssFonte(f); document.head.appendChild(l); return l; });
    return () => links.forEach((l) => l.remove());
  }, [cat.fontes]);

  const ver = (mudar: Partial<Escolha>) => {
    const x = { ...e, ...mudar };
    const q = new URLSearchParams({ layout: x.layoutHome, visual: x.visualSite, fonte: x.fonteSite || "visual" });
    return `/?${q.toString()}`;
  };
  // PADRÕES em primeiro: o deste site ("proprio", com o nome do segmento — VISUAL_DO_SITE) e o Padrão Global (p2pcorp.com.br);
  // `ocultar` tira o que seria igual ao do site (no p2pcorp, o Padrão Global). Os demais, por categoria.
  const escondidos = VISUAL_DO_SITE?.ocultar ?? [];
  const padroes = useMemo(() => cat.visuais.filter((v) => v.categoria === "Padrões" && v.id !== VISUAL_PADRAO && !escondidos.includes(v.id)), [cat.visuais]);
  const outros = useMemo(() => cat.visuais.filter((v) => v.categoria !== "Padrões" && !escondidos.includes(v.id)), [cat.visuais]);
  const categorias = useMemo(() => categoriasVisuais(outros), [outros]);
  const mostrar = categoria ? [categoria] : categorias;
  const mudou = original && (e.layoutHome !== salvo.layoutHome || e.visualSite !== salvo.visualSite || e.fonteSite !== salvo.fonteSite || usarCores);

  const salvar = async () => {
    setSalvando(true);
    try {
      const v = visualDe(e.visualSite, cat.visuais);
      const cores = v.id === VISUAL_PADRAO && VISUAL_DO_SITE ? VISUAL_DO_SITE.cores : v.cores;
      const dados = await gravarConfigModelos(e, usarCores ? { principal: cores[0], destaque: cores[1], escura: cores[2], tema: v.id === VISUAL_PADRAO && VISUAL_DO_SITE ? VISUAL_DO_SITE.tema : v.tema_recomendado } : undefined);
      registrarAuditoria(sessao, { colecao: "configuracoes", id_registro: "geral", acao: "alteracao", descricao: "Modelos e fontes do site alterados no /admin", dados_anteriores: original, dados_novos: dados });
      setOriginal({ ...(original ?? {}), ...dados });
      setSalvo(e);
      setUsarCores(false);
      avisar("Modelo salvo. O site já abre com a nova escolha.");
      renovarSite().catch(() => {});
    } catch {
      avisar("Não foi possível salvar. Confira a conexão e tente de novo.");
    } finally { setSalvando(false); }
  };

  const novoModelo = async (r: any) => {
    await criar(COLECAO_MODELOS_SITE, r);
    await recarregar();
    setCarregando(false);
    if (r.tipo === "visual") setE((o) => ({ ...o, visualSite: r.codigo })); else setE((o) => ({ ...o, fonteSite: r.codigo }));
    avisar(`${r.tipo === "visual" ? "Visual" : "Fonte"} “${r.nome}” carregado. Já está escolhido — confira em “Ver a combinação” e salve.`);
    registrarAuditoria(sessao, { colecao: COLECAO_MODELOS_SITE, id_registro: r.codigo, acao: "criacao", descricao: `Modelo do site carregado: ${r.nome}`, dados_novos: r });
  };
  const excluirModelo = async (id: string | undefined, nome: string) => {
    if (!id || !window.confirm(`Excluir “${nome}” deste site? Quem estiver usando volta para o padrão.`)) return;
    await excluir(COLECAO_MODELOS_SITE, id);
    registrarAuditoria(sessao, { colecao: COLECAO_MODELOS_SITE, id_registro: id, acao: "exclusao", descricao: `Modelo do site excluído: ${nome}` });
    await recarregar();
    renovarSite().catch(() => {});
  };

  if (original === undefined) return <div className="card adm-vazio">Carregando...</div>;
  const visual0 = visualDe(e.visualSite, cat.visuais);
  const visual = visual0.id === VISUAL_PADRAO && VISUAL_DO_SITE ? { ...visual0, nome: VISUAL_DO_SITE.nome, cores: VISUAL_DO_SITE.cores, tema_recomendado: VISUAL_DO_SITE.tema } : visual0;
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <style>{ESTILO}</style>

      {LAYOUTS_HOME.length > 0 && (
        <div className="card">
          <div className="adm-titulo-form"><h2>1. Layout do site</h2></div>
          <p className="texto-mut" style={{ marginTop: -8 }}>Como o site inteiro é organizado: o menu (no topo, na lateral, em painel ou de jornal) e a página inicial. Vale em todas as páginas públicas.</p>
          <div className="mds-grade">
            {LAYOUTS_HOME.map((l) => (
              <Cartao key={l.id} ativo={e.layoutHome === l.id} aoEscolher={() => setE((o) => ({ ...o, layoutHome: l.id }))}
                imagem={l.imagem} nome={l.nome} descricao={l.descricao} verHref={ver({ layoutHome: l.id })} />
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="adm-titulo-form mds-cab"><h2>{LAYOUTS_HOME.length ? "2." : "1."} Visual do site</h2>
          {!carregando && <button type="button" className="mds-carregar" onClick={() => setCarregando(true)}><Plus size={15} /> Carregar visual ou fonte</button>}
        </div>
        <p className="texto-mut" style={{ marginTop: -8 }}>Fontes, cantos, cartões e fundos: os modelos padrão, os do catálogo da P2P Corp e os que a sua equipe de design carregar. As cores continuam as da Configuração do site, a não ser que você marque a opção abaixo.</p>
        {carregando && (
          <FormModeloSite destino="site" categorias={categorias} aoFechar={() => setCarregando(false)} salvar={novoModelo}
            enviarArquivo={(b, nome) => subirArquivo(new File([b], nome, { type: b.type || undefined }))} />
        )}
        <div className="mds-filtros">
          {["", ...categorias].map((c) => (
            <button key={c || "todas"} type="button" className={`mds-filtro${categoria === c ? " ativo" : ""}`} onClick={() => setCategoria(c)}>
              {c || "Todas"}{c && <span style={{ opacity: .7 }}> ({outros.filter((v) => v.categoria === c).length})</span>}
            </button>
          ))}
        </div>
        <div className="mds-cat">Padrões</div>
        <div className="mds-grade" style={{ marginBottom: 6 }}>
          <Cartao ativo={e.visualSite === VISUAL_PADRAO} aoEscolher={() => setE((o) => ({ ...o, visualSite: VISUAL_PADRAO }))}
            imagem={VISUAL_DO_SITE?.imagem || "/modelos/padrao.jpg"} nome={VISUAL_DO_SITE?.nome || "Padrão do site"}
            descricao={VISUAL_DO_SITE?.descricao || "O visual próprio deste site — fica assim até você escolher outro."} cores={VISUAL_DO_SITE?.cores} verHref={ver({ visualSite: VISUAL_PADRAO })} />
          {padroes.map((v) => (
            <Cartao key={v.id} ativo={e.visualSite === v.id} aoEscolher={() => setE((o) => ({ ...o, visualSite: v.id }))}
              imagem={capaDoVisual(v)} nome={v.nome} descricao={v.descricao} cores={v.cores} verHref={ver({ visualSite: v.id })} />
          ))}
        </div>
        {mostrar.map((c) => (
          <div key={c}>
            {!categoria && <div className="mds-cat">{c}</div>}
            <div className="mds-grade">
              {outros.filter((v) => v.categoria === c).sort((a, b) => a.ordem - b.ordem).map((v) => (
                <Cartao key={v.id} ativo={e.visualSite === v.id} aoEscolher={() => setE((o) => ({ ...o, visualSite: v.id }))} origem={v.origem}
                  aoExcluir={v.origem === "site" ? () => excluirModelo(v.registro_id, v.nome) : undefined}
                  imagem={capaDoVisual(v)} nome={v.nome} descricao={`${v.descricao} Fica melhor no tema ${v.tema_recomendado}.`} cores={v.cores} verHref={ver({ visualSite: v.id })} />
              ))}
            </div>
          </div>
        ))}
        <label className="mds-opcao">
          <input type="checkbox" checked={usarCores} onChange={(x) => setUsarCores(x.target.checked)} />
          <span>Usar também as <b>cores</b> do modelo “{visual.nome}” ({visual.cores.join(", ")}) e o <b>tema {visual.tema_recomendado}</b> — troca as cores da Configuração do site ao salvar.</span>
        </label>
      </div>

      <div className="card">
        <div className="adm-titulo-form mds-cab"><h2>{LAYOUTS_HOME.length ? "3." : "2."} Fontes</h2>
          {!carregando && <button type="button" className="mds-carregar" onClick={() => setCarregando(true)}><Plus size={15} /> Carregar fonte</button>}
        </div>
        <p className="texto-mut" style={{ marginTop: -8 }}>Fonte dos títulos e do texto. “Do visual” usa as fontes do modelo escolhido acima.</p>
        <div className="mds-grade">
          <Cartao ativo={!e.fonteSite} aoEscolher={() => setE((o) => ({ ...o, fonteSite: "" }))} nome="Do visual escolhido" descricao={`As fontes do modelo “${visual.nome}”.`} verHref={ver({ fonteSite: "" })}>
            <div className="mds-amostra-t">Aa</div>
          </Cartao>
          {cat.fontes.map((f) => (
            <Cartao key={f.id} ativo={e.fonteSite === f.id} aoEscolher={() => setE((o) => ({ ...o, fonteSite: f.id }))} nome={f.nome} descricao={f.estilo} verHref={ver({ fonteSite: f.id })}
              origem={f.origem} aoExcluir={f.origem === "site" ? () => excluirModelo(f.registro_id, f.nome) : undefined}>
              <div className="mds-amostra-t" style={{ fontFamily: f.titulo }}>Título de exemplo</div>
              <div className="mds-amostra-p" style={{ fontFamily: f.texto }}>Texto corrido do site, com números 0123456789.</div>
            </Cartao>
          ))}
        </div>
      </div>

      <div className="mds-barra">
        <div style={{ display: "flex", flexDirection: "column" }}>
          <b>{LAYOUTS_HOME.find((l) => l.id === e.layoutHome)?.nome ? `${LAYOUTS_HOME.find((l) => l.id === e.layoutHome)!.nome} · ` : ""}{visual.nome} · {cat.fontes.find((f) => f.id === e.fonteSite)?.nome || "fontes do visual"}</b>
          <small>{mudou ? "Escolha ainda não salva — confira antes em “Ver a combinação”." : "Esta é a escolha que está no ar."}</small>
        </div>
        <a className="btn btn-outline" href={ver({})} target="_blank" rel="noopener noreferrer" style={{ marginLeft: "auto" }}><Eye size={16} /> Ver a combinação</a>
        <button type="button" className="btn btn-primary" disabled={salvando || !mudou} onClick={salvar}><Save size={16} /> {salvando ? "Salvando..." : "Salvar"}</button>
      </div>
    </div>
  );
}

export default function TelaModelosSite() {
  useTituloAdmin("Modelos e fontes");
  return <Protegido permissao={PERMISSAO_MODELOS}><Tela /></Protegido>;
}
