"use client";
// CARREGAR UM MODELO NOVO (dono, 01/12/2026 — sites white-label: o designer do cliente manda o visual e as fontes, sem mexer no
// código nem fazer build). FONTE ÚNICA: packages/layout/src/sites/modelos — usado no admsite360 (catálogo GERAL da P2P Corp) e
// copiado para o /admin de cada site (modelos DO CLIENTE) por scripts/copiar-modelos-site.py. Só React + catalogo.ts: quem usa
// entrega `enviarArquivo` (Storage dele) e `salvar` (banco dele). Só entram CSS, imagens e fontes — nada de HTML/JavaScript.
import { useState } from "react";
import { Check, Upload, X } from "lucide-react";
import {
  pilhaDaFamilia, prepararCssVisual, problemaFonte, problemaVisual, slugModelo,
  type ArquivoFonte, type FeitoPara, type RegistroModelo,
} from "@/lib/modelosSite";

type Props = {
  destino: "geral" | "site";
  categorias?: string[];
  enviarArquivo: (arquivo: Blob, nome: string) => Promise<string>;
  salvar: (r: RegistroModelo) => Promise<void>;
  aoFechar: () => void;
};

const ESTILO = `
.mdf{border:1px solid var(--line,#d0d7e2);border-radius:12px;padding:16px 18px;margin:12px 0;background:var(--sup,transparent)}
.mdf-abas{display:flex;gap:6px;margin-bottom:14px}
.mdf-aba{border:1px solid var(--line,#d0d7e2);background:transparent;color:inherit;border-radius:7px;padding:6px 14px;cursor:pointer;font-weight:600}
.mdf-aba.ativo{background:var(--blue,#075fd7);border-color:var(--blue,#075fd7);color:#fff}
.mdf-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px 16px}
.mdf label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}
.mdf label small{font-weight:400;opacity:.7}
.mdf input[type=text],.mdf input[type=url],.mdf select,.mdf textarea{border:1px solid var(--line,#d0d7e2);border-radius:7px;padding:8px 10px;background:transparent;color:inherit;font:inherit;font-weight:400}
.mdf select option{color:#111}
.mdf textarea{min-height:130px;font-family:ui-monospace,Consolas,monospace;font-size:12px}
.mdf-cores{display:flex;gap:10px}
.mdf-cores input{width:52px;height:36px;border:1px solid var(--line,#d0d7e2);border-radius:7px;padding:2px;background:transparent}
.mdf-larga{grid-column:1/-1}
.mdf-dica{font-size:12.5px;opacity:.75;line-height:1.5;margin:4px 0 0}
.mdf-acoes{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap;align-items:center}
.mdf-erro{color:#e3293c;font-size:13px;margin-right:auto}
.mdf-btn{display:inline-flex;align-items:center;gap:6px;border-radius:7px;padding:8px 14px;font-weight:600;cursor:pointer;border:1px solid var(--line,#d0d7e2);background:transparent;color:inherit}
.mdf-btn.principal{background:var(--blue,#075fd7);border-color:var(--blue,#075fd7);color:#fff}
.mdf-btn:disabled{opacity:.6;cursor:default}
`;

const lerTexto = (f: File) => f.text();

export default function FormModeloSite({ destino, categorias = [], enviarArquivo, salvar, aoFechar }: Props) {
  const [tipo, setTipo] = useState<"visual" | "fonte">("visual");
  const [erro, setErro] = useState("");
  const [progresso, setProgresso] = useState("");
  // visual
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descricao, setDescricao] = useState("");
  const [cores, setCores] = useState(["#0b5cd5", "#12b886", "#0b1f3a"]);
  const [temaRec, setTemaRec] = useState<"claro" | "escuro">("claro");
  const [feitoPara, setFeitoPara] = useState<FeitoPara>("claro");
  const [css, setCss] = useState("");
  const [capa, setCapa] = useState<File | null>(null);
  const [googleVisual, setGoogleVisual] = useState("");
  // fonte
  const [tituloFam, setTituloFam] = useState("");
  const [textoFam, setTextoFam] = useState("");
  const [serifa, setSerifa] = useState(false);
  const [googleFonte, setGoogleFonte] = useState("");
  const [arqTitulo, setArqTitulo] = useState<File[]>([]);
  const [arqTexto, setArqTexto] = useState<File[]>([]);

  const codigo = () => `${destino}-${slugModelo(nome) || "modelo"}-${Date.now().toString(36)}`;

  const salvarVisual = async () => {
    const p = problemaVisual({ nome, categoria, cores, css });
    if (p) return setErro(p);
    if (googleVisual && !/^https:\/\/fonts\.googleapis\.com\/css2?\?/.test(googleVisual)) return setErro("O link das fontes deve ser do Google Fonts.");
    const cod = codigo();
    setProgresso("Preparando o CSS…");
    const cssPronto = prepararCssVisual(css, feitoPara);
    setProgresso("Enviando o CSS…");
    const css_url = await enviarArquivo(new Blob([cssPronto], { type: "text/css" }), `${cod}.css`);
    let capa_url: string | null = null;
    if (capa) { setProgresso("Enviando a imagem…"); capa_url = await enviarArquivo(capa, `${cod}-capa.${(capa.name.split(".").pop() || "jpg").toLowerCase()}`); }
    setProgresso("Gravando…");
    await salvar({ codigo: cod, tipo: "visual", ativo: true, nome: nome.trim(), categoria: categoria.trim(), descricao: descricao.trim(), cores,
      tema_recomendado: temaRec, feito_para: feitoPara, css_url, capa_url, google_fonts: googleVisual.trim() || null });
  };

  const salvarFonte = async () => {
    const arquivosPrevistos: ArquivoFonte[] = [...arqTitulo, ...arqTexto].map(() => ({ familia: "", url: "" }));
    const p = problemaFonte({ nome, tituloFamilia: tituloFam, textoFamilia: textoFam, google_fonts: googleFonte, arquivos: arquivosPrevistos });
    if (p) return setErro(p);
    const cod = codigo();
    const arquivos: ArquivoFonte[] = [];
    const subir = async (lista: File[], familia: string) => {
      for (const f of lista) {
        setProgresso(`Enviando ${f.name}…`);
        const url = await enviarArquivo(f, `${cod}-${slugModelo(f.name.replace(/\.[^.]+$/, ""))}.${(f.name.split(".").pop() || "woff2").toLowerCase()}`);
        const n = f.name.toLowerCase();
        const peso = /black|900/.test(n) ? "900" : /extrabold|800/.test(n) ? "800" : /semibold|600/.test(n) ? "600" : /bold|700/.test(n) ? "700" : /medium|500/.test(n) ? "500" : /light|300/.test(n) ? "300" : lista.length === 1 ? "100 900" : "400";
        arquivos.push({ familia, url, peso, estilo: /italic/.test(n) ? "italic" : "normal" });
      }
    };
    await subir(arqTitulo, tituloFam);
    await subir(arqTexto, textoFam);
    setProgresso("Gravando…");
    await salvar({ codigo: cod, tipo: "fonte", ativo: true, nome: nome.trim(), descricao: descricao.trim(),
      titulo: pilhaDaFamilia(tituloFam, serifa), texto: pilhaDaFamilia(textoFam, false), google_fonts: googleFonte.trim() || "", arquivos });
  };

  const enviar = async () => {
    setErro("");
    try { await (tipo === "visual" ? salvarVisual() : salvarFonte()); }
    catch (e: any) { setErro(e?.message || "Não foi possível salvar. Confira a conexão e tente de novo."); }
    finally { setProgresso(""); }
  };

  return (
    <div className="mdf">
      <style>{ESTILO}</style>
      <div className="mdf-abas">
        <button type="button" className={`mdf-aba${tipo === "visual" ? " ativo" : ""}`} onClick={() => setTipo("visual")}>Carregar visual</button>
        <button type="button" className={`mdf-aba${tipo === "fonte" ? " ativo" : ""}`} onClick={() => setTipo("fonte")}>Carregar fonte</button>
        <span style={{ marginLeft: "auto", fontSize: 12, opacity: .7, alignSelf: "center" }}>
          {destino === "geral" ? "Vai para o catálogo da P2P Corp — todos os sites veem." : "Fica só neste site."}
        </span>
      </div>

      <div className="mdf-grade">
        <label>Nome<input type="text" value={nome} onChange={(e) => setNome(e.target.value)} placeholder={tipo === "visual" ? "Ex.: Governo da Bahia" : "Ex.: Fontes do Governo"} /></label>
        {tipo === "visual" && (
          <label>Categoria
            <input type="text" list="mdf-categorias" value={categoria} onChange={(e) => setCategoria(e.target.value)} placeholder="Ex.: Empresas e governo" />
            <datalist id="mdf-categorias">{categorias.map((c) => <option key={c} value={c} />)}</datalist>
          </label>
        )}
        <label className="mdf-larga">Descrição <small>(aparece no cartão)</small><input type="text" value={descricao} onChange={(e) => setDescricao(e.target.value)} /></label>

        {tipo === "visual" ? (
          <>
            <label>Cores <small>principal, destaque e escura</small>
              <span className="mdf-cores">{cores.map((c, i) => <input key={i} type="color" value={c} onChange={(e) => setCores((o) => o.map((x, k) => (k === i ? e.target.value : x)))} />)}</span>
            </label>
            <label>O CSS foi feito para
              <select value={feitoPara} onChange={(e) => setFeitoPara(e.target.value as FeitoPara)}>
                <option value="claro">o tema claro (as cores só valem no claro)</option>
                <option value="escuro">o tema escuro (as cores só valem no escuro)</option>
                <option value="ambos">os dois temas</option>
              </select>
            </label>
            <label>Tema recomendado
              <select value={temaRec} onChange={(e) => setTemaRec(e.target.value as "claro" | "escuro")}><option value="claro">claro</option><option value="escuro">escuro</option></select>
            </label>
            <label>Imagem do cartão <small>(opcional — 720 × 500)</small><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setCapa(e.target.files?.[0] || null)} /></label>
            <label className="mdf-larga">Arquivo .css <small>— ou cole o CSS abaixo</small>
              <input type="file" accept=".css,text/css" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setCss(await lerTexto(f)); }} />
              <textarea value={css} onChange={(e) => setCss(e.target.value)} placeholder=".hero h1 { font-size: 60px; }  .card8 { border-radius: 4px; } ..." />
            </label>
            <label className="mdf-larga">Fontes usadas pelo CSS <small>(opcional — link do Google Fonts)</small><input type="url" value={googleVisual} onChange={(e) => setGoogleVisual(e.target.value)} placeholder="https://fonts.googleapis.com/css2?family=..." /></label>
            <p className="mdf-dica mdf-larga">O CSS usa as classes do site (topbar, hero, card8, section, cta, pagina-cab, footer…) e as variáveis --blue, --green, --navy (as cores
              da Configuração do site). Ele fica preso ao site: não muda o /admin. HTML e JavaScript não são aceitos.</p>
          </>
        ) : (
          <>
            <label>Família dos títulos<input type="text" value={tituloFam} onChange={(e) => setTituloFam(e.target.value)} placeholder="Ex.: Rawline" /></label>
            <label>Família do texto<input type="text" value={textoFam} onChange={(e) => setTextoFam(e.target.value)} placeholder="Ex.: Open Sans" /></label>
            <label style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><input type="checkbox" checked={serifa} onChange={(e) => setSerifa(e.target.checked)} /> Títulos com serifa</label>
            <label className="mdf-larga">Link do Google Fonts <small>— OU envie os arquivos abaixo</small><input type="url" value={googleFonte} onChange={(e) => setGoogleFonte(e.target.value)} placeholder="https://fonts.googleapis.com/css2?family=..." /></label>
            <label>Arquivos dos títulos <small>.woff2 / .woff / .ttf (um ou vários pesos)</small><input type="file" multiple accept=".woff2,.woff,.ttf,.otf" onChange={(e) => setArqTitulo(Array.from(e.target.files || []))} /></label>
            <label>Arquivos do texto <small>.woff2 / .woff / .ttf</small><input type="file" multiple accept=".woff2,.woff,.ttf,.otf" onChange={(e) => setArqTexto(Array.from(e.target.files || []))} /></label>
            <p className="mdf-dica mdf-larga">O peso de cada arquivo sai do nome (Bold = 700, SemiBold = 600, Light = 300…). Confira se a licença da fonte permite usar no site.</p>
          </>
        )}
      </div>

      <div className="mdf-acoes">
        {erro && <span className="mdf-erro">{erro}</span>}
        {progresso && <span style={{ fontSize: 13, opacity: .8, marginRight: "auto" }}><Upload size={13} /> {progresso}</span>}
        <button type="button" className="mdf-btn" onClick={aoFechar} disabled={!!progresso}><X size={15} /> Cancelar</button>
        <button type="button" className="mdf-btn principal" onClick={enviar} disabled={!!progresso}><Check size={15} /> Salvar {tipo === "visual" ? "visual" : "fonte"}</button>
      </div>
    </div>
  );
}
