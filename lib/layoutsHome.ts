// Layouts do site (nenhum: a página inicial é uma só).
export const LAYOUTS_HOME: { id: string; nome: string; descricao: string; imagem: string }[] = [];
export const LAYOUT_PADRAO = "";

/** O VISUAL PADRÃO deste site = o PRÓPRIO dele (visual "proprio", sem CSS extra), com o nome do SEGMENTO. Aparece em primeiro
 *  no /admin → Modelos e fontes; `ocultar` tira do catálogo deste site o que seria igual a ele. */
export const VISUAL_DO_SITE: { nome: string; descricao: string; imagem: string; cores: string[]; tema: "claro" | "escuro"; ocultar?: string[] } | null = {
  nome: "Padrão Mobilidade", descricao: "O visual próprio deste site — fica assim até você escolher outro.",
  imagem: "/modelos/padrao.jpg", cores: ["#075fd7", "#07a958", "#0b1f45"], tema: "escuro", ocultar: [],
};
