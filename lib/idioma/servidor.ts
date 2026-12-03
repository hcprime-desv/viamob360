// CÓPIA gerada por scripts/copiar-idioma-site.py — NÃO edite aqui: altere em packages/layout/src/sites/idioma e copie de novo.
// Idioma da página no SERVIDOR (cookie `idioma-site` > Accept-Language > português) — kit de idiomas dos sites.
import { cookies, headers } from "next/headers";
import { COOKIE_IDIOMA, idiomaDe, type Idioma } from "./idioma";

export async function idiomaAtual(): Promise<Idioma> {
  const [ck, hd] = await Promise.all([cookies(), headers()]);
  return idiomaDe(ck.get(COOKIE_IDIOMA)?.value, hd.get("accept-language"));
}
