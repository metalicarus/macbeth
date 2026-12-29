/*
 * Partes da sintaxe do Fountain que a leitura (import/fountain.ts) e a
 * escrita (export/fountain.ts) precisam entender do mesmo jeito.
 */

/** Par da folha de título: "Title: Macbeth". */
export const TITLE_KEY = /^([A-Za-z][A-Za-z ]*):\s*(.*)$/;

/** Cabeçalho de cena de roteiro: "INT. CASTELO - NOITE". */
export const SCENE_HEADING = /^(?:INT|EXT|EST|INT\.?\/EXT|I\/E)[.\s]/i;

/**
 * Asterisco e sublinhado são ênfase, e "[[" abre uma nota: no texto da peça,
 * vão com uma barra invertida na frente.
 */
export function escapeMarkup(text: string): string {
  return text.replace(/[*_]/g, '\\$&').replace(/\[(?=\[)/g, '[\\');
}

export function unescapeMarkup(text: string): string {
  return text.replace(/\[\\(?=\[)/g, '[').replace(/\\([*_])/g, '$1');
}
