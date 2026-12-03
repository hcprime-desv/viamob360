"use client";
// CÓPIA gerada por scripts/copiar-idioma-site.py — NÃO edite aqui: altere em packages/layout/src/sites/idioma e copie de novo.
// IDIOMAS DOS SITES — peças do navegador (kit comum; copiado por scripts/copiar-idioma-site.py):
//   <IdiomaProvider idioma>  o idioma que o servidor já usou (cookie)
//   <BarraIdioma />          faixa fina acima do topo com as BANDEIRAS (SVG — o emoji não aparece no Windows)
//   <TradutorPagina />       com a página em inglês/espanhol, troca os textos pela tradução: 1º as REVISADAS
//                            (lib/idioma/revisadas.ts), 2º o cache deste navegador, 3º a rota /api/traduzir do site (Claude, chave
//                            só no servidor). Acompanha o que aparece depois (listas ao vivo, janelas). Fica de fora o que estiver
//                            em [data-sem-traducao] / translate="no", campos digitados, código e o /admin.
import { createContext, useContext, useEffect } from "react";
import { COOKIE_IDIOMA, IDIOMAS, REVISADAS_COMUNS, type Idioma, type Revisadas } from "@/lib/idioma/idioma";
import "./idioma.css";

const Ctx = createContext<Idioma>("pt");
export function IdiomaProvider({ idioma, children }: { idioma: Idioma; children: React.ReactNode }) {
  return <Ctx.Provider value={idioma}>{children}</Ctx.Provider>;
}
export const useIdioma = () => useContext(Ctx);

export function Bandeira({ idioma, largura = 22 }: { idioma: Idioma; largura?: number }) {
  const p = { width: largura, height: Math.round(largura * 0.7), "aria-hidden": true, style: { borderRadius: 2, boxShadow: "0 0 0 1px rgba(0,0,0,.25)", display: "block" } } as const;
  if (idioma === "pt") return (
    <svg viewBox="0 0 20 14" {...p}><rect width="20" height="14" fill="#009c3b" /><path d="M10 1.6 18.2 7 10 12.4 1.8 7Z" fill="#ffdf00" />
      <circle cx="10" cy="7" r="3.1" fill="#002776" /><path d="M7 6.3c2-.6 4.2-.3 6 .9" stroke="#fff" strokeWidth=".6" fill="none" /></svg>
  );
  if (idioma === "es") return (
    <svg viewBox="0 0 20 14" {...p}><rect width="20" height="14" fill="#aa151b" /><rect y="3.5" width="20" height="7" fill="#f1bf00" />
      <rect x="4.4" y="5.3" width="2.2" height="3.4" rx=".4" fill="#aa151b" /></svg>
  );
  return (
    <svg viewBox="0 0 20 14" {...p}><rect width="20" height="14" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((y) => <rect key={y} y={(y * 14) / 13} width="20" height={14 / 13} fill="#b22234" />)}
      <rect width="8.6" height={(14 / 13) * 7} fill="#3c3b6e" />
      {[1.4, 3.6, 5.8].map((y) => [1.4, 3.3, 5.2, 7.1].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".45" fill="#fff" />))}</svg>
  );
}

/** Troca o idioma: grava o cookie e recarrega (a página vem do servidor no idioma; o tradutor recomeça do zero). */
export function trocarIdioma(id: Idioma) {
  document.cookie = `${COOKIE_IDIOMA}=${id}; path=/; max-age=31536000; samesite=lax`;
  window.location.reload();
}

export function SeletorIdioma() {
  const idioma = useIdioma();
  return (
    <div className="idioma-seletor" role="group" aria-label="Idioma · Language · Idioma" data-sem-traducao>
      {IDIOMAS.map((i) => (
        <button key={i.id} type="button" lang={i.html} title={i.nome} aria-label={i.nome} aria-pressed={i.id === idioma} onClick={() => i.id !== idioma && trocarIdioma(i.id)}>
          <Bandeira idioma={i.id} />
        </button>
      ))}
    </div>
  );
}

/** Faixa fina acima do topo com as bandeiras (o site escolhe se usa a faixa ou põe o <SeletorIdioma/> no próprio topo). */
export function BarraIdioma() {
  return (
    <div className="barra-idioma" data-sem-traducao>
      <div className="barra-idioma-in"><SeletorIdioma /></div>
    </div>
  );
}

// ── tradutor da página ───────────────────────────────────────────────────────────────────────────────────────────────
const IGNORAR = "script,style,noscript,code,pre,textarea,input,select,option,svg,[data-sem-traducao],[translate='no'],.notranslate";
const ATRIBUTOS = ["placeholder", "title", "aria-label", "alt"] as const;
const temTexto = (t: string) => /\p{L}{2,}/u.test(t) && t.length <= 3000 && !/^https?:\/\//.test(t);

export function TradutorPagina({ revisadas = {} }: { revisadas?: Revisadas }) {
  const idioma = useIdioma();
  useEffect(() => {
    if (idioma === "pt" || typeof window === "undefined" || /^\/admin/.test(location.pathname)) return;
    const CHAVE = `traducoes-site-${idioma}`;
    let cache: Record<string, string> = {};
    try { cache = JSON.parse(localStorage.getItem(CHAVE) || "{}"); } catch { /* sem cache */ }
    const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cache)); } catch { /* cheio/bloqueado */ } };
    const pronta = (t: string) => revisadas[t]?.[idioma as "en" | "es"] || REVISADAS_COMUNS[t]?.[idioma as "en" | "es"] || cache[t];
    // o que espera tradução: texto → onde aplicar (nós de texto e atributos)
    const pendentes = new Map<string, (() => void)[]>();
    const feitos = new WeakSet<Node>();
    let aplicando = false;

    const aplicarTexto = (n: Text) => {
      const bruto = n.nodeValue || ""; const t = bruto.trim();
      if (!temTexto(t) || feitos.has(n)) return;
      const ok = () => { const tr = pronta(t); if (tr && n.nodeValue === bruto) { n.nodeValue = bruto.replace(t, tr); feitos.add(n); } };
      if (pronta(t)) ok(); else (pendentes.get(t) ?? pendentes.set(t, []).get(t)!).push(ok);
    };
    const aplicarAtributos = (el: Element) => {
      for (const a of ATRIBUTOS) {
        const v = el.getAttribute(a)?.trim();
        if (!v || !temTexto(v) || el.getAttribute(`data-trad-${a}`) === "1") continue;
        const ok = () => { const tr = pronta(v); if (tr && el.getAttribute(a)?.trim() === v) { el.setAttribute(a, tr); el.setAttribute(`data-trad-${a}`, "1"); } };
        if (pronta(v)) ok(); else (pendentes.get(v) ?? pendentes.set(v, []).get(v)!).push(ok);
      }
    };
    const varrer = (raiz: Node) => {
      const el = raiz.nodeType === 1 ? (raiz as Element) : raiz.parentElement;
      if (!el || el.closest(IGNORAR)) return;
      if (raiz.nodeType === 3) { aplicarTexto(raiz as Text); return; }
      aplicarAtributos(raiz as Element);
      const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
        acceptNode: (n) => (n.nodeType === 1 && (n as Element).matches(IGNORAR) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
      });
      for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? aplicarTexto(n as Text) : aplicarAtributos(n as Element);
    };

    let timer: ReturnType<typeof setTimeout> | null = null;
    const pedir = () => {
      if (timer) return;
      timer = setTimeout(async () => {
        timer = null;
        const textos = [...pendentes.keys()].filter((t) => !pronta(t)).slice(0, 80);
        if (!textos.length) { esvaziar(); return; }
        try {
          const r = await fetch("/api/traduzir", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ para: idioma, textos }) });
          const j = await r.json();
          (j?.traducoes || []).forEach((tr: string, i: number) => { if (tr && tr !== textos[i]) cache[textos[i]] = tr; });
          salvar();
        } catch { /* sem rede: fica o original */ }
        esvaziar();
        if ([...pendentes.keys()].some((t) => !pronta(t) && !textos.includes(t))) pedir();
      }, 120);
    };
    const esvaziar = () => {
      aplicando = true;
      for (const [t, fs] of pendentes) if (pronta(t)) { fs.forEach((f) => f()); pendentes.delete(t); }
      aplicando = false;
    };

    aplicando = true; varrer(document.body); aplicando = false;
    if (pendentes.size) pedir();
    const obs = new MutationObserver((ms) => {
      if (aplicando) return;
      for (const m of ms) {
        if (m.type === "characterData") { feitos.delete(m.target); aplicarTexto(m.target as Text); }
        m.addedNodes.forEach((n) => varrer(n));
      }
      if (pendentes.size) pedir();
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => { obs.disconnect(); if (timer) clearTimeout(timer); };
  }, [idioma, revisadas]);
  return null;
}
