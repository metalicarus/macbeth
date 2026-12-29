import { Extension } from '@tiptap/core';
import { closeHistory } from '@tiptap/pm/history';
import type { Mark, Node as PMNode } from '@tiptap/pm/model';
import { Plugin, PluginKey, TextSelection, type EditorState, type Transaction } from '@tiptap/pm/state';
import { Decoration, DecorationSet, type EditorView } from '@tiptap/pm/view';

/*
 * Localizar e substituir no texto da peça: títulos, rubricas, nomes, parentéticos
 * e falas. Todos os achados ganham a classe "find-match" e o atual, "find-current".
 *
 * O nome do personagem é encontrado, mas nunca substituído: ele vem do cadastro,
 * e trocá-lo só numa fala criaria outro personagem.
 */

export interface FindMatch {
  from: number;
  to: number;
  /** Está no nome do personagem: não pode ser substituído por aqui. */
  isName: boolean;
}

export interface FindState {
  query: string;
  /** Diferencia maiúsculas e acentos. */
  exact: boolean;
  matches: FindMatch[];
  /** Índice do achado atual em `matches`, ou -1 se não há nenhum. */
  current: number;
  decorations: DecorationSet;
}

type FindMeta =
  | { type: 'search'; query: string; exact: boolean }
  | { type: 'current'; index: number }
  /** Depois de substituir: o atual passa a ser o primeiro achado a partir desta posição. */
  | { type: 'from'; pos: number };

export const findKey = new PluginKey<FindState>('find');

/**
 * Com uma busca curta ("a") numa peça longa são dezenas de milhares de achados,
 * e desenhar todos travaria a digitação: só os mais próximos do atual aparecem.
 */
const MAX_DRAWN = 1000;

/** Texto preparado para a busca e, para cada caractere dele, onde começa e termina o original. */
interface Folded {
  text: string;
  starts: number[];
  ends: number[];
}

const QUOTES: Record<string, string> = { '‘': "'", '’': "'", '“': '"', '”': '"' };

/** Ignora maiúsculas, acentos e o desenho das aspas, guardando as posições originais. */
function fold(text: string): Folded {
  const folded: Folded = { text: '', starts: [], ends: [] };
  let at = 0;
  for (const char of text) {
    const end = at + char.length;
    const plain = (QUOTES[char] ?? char).normalize('NFD').toLowerCase().replace(/\p{M}/gu, '');
    // Acento escrito como caractere à parte: pertence à letra anterior.
    if (!plain && folded.ends.length > 0) folded.ends[folded.ends.length - 1] = end;
    for (let i = 0; i < plain.length; i++) {
      folded.starts.push(at);
      folded.ends.push(end);
    }
    folded.text += plain;
    at = end;
  }
  return folded;
}

function occurrences(text: string, query: string): number[] {
  const found: number[] = [];
  for (let at = text.indexOf(query); at !== -1; at = text.indexOf(query, at + query.length)) found.push(at);
  return found;
}

/** Os nós não mudam de identidade enquanto o conteúdo é o mesmo: o texto preparado fica guardado. */
const foldedBlocks = new WeakMap<PMNode, Folded>();

// A quebra de verso vira "\n" (1 caractere), então a posição no texto é a do documento.
const blockText = (block: PMNode) => block.textBetween(0, block.content.size, undefined, '\n');

function findInBlock(block: PMNode, query: string, exact: boolean): { from: number; to: number }[] {
  if (exact) return occurrences(blockText(block), query).map((from) => ({ from, to: from + query.length }));
  let folded = foldedBlocks.get(block);
  if (!folded) {
    folded = fold(blockText(block));
    foldedBlocks.set(block, folded);
  }
  const { text, starts, ends } = folded;
  return occurrences(text, query).map((at) => ({ from: starts[at]!, to: ends[at + query.length - 1]! }));
}

export function findMatches(doc: PMNode, query: string, exact = false): FindMatch[] {
  const wanted = exact ? query : fold(query).text;
  if (!wanted) return [];
  const matches: FindMatch[] = [];
  doc.descendants((node, pos) => {
    if (!node.isTextblock) return true;
    const isName = node.type.name === 'speechCue';
    for (const { from, to } of findInBlock(node, wanted, exact)) {
      matches.push({ from: pos + 1 + from, to: pos + 1 + to, isName });
    }
    return false;
  });
  return matches;
}

/** O primeiro achado a partir da posição; passando do fim, volta ao começo. */
function matchFrom(matches: FindMatch[], pos: number): number {
  if (matches.length === 0) return -1;
  return Math.max(
    matches.findIndex((m) => m.from >= pos),
    0,
  );
}

function decorate(doc: PMNode, matches: FindMatch[], current: number): DecorationSet {
  if (matches.length === 0) return DecorationSet.empty;
  const first = Math.max(0, Math.min(current - MAX_DRAWN / 2, matches.length - MAX_DRAWN));
  return DecorationSet.create(
    doc,
    matches
      .slice(first, first + MAX_DRAWN)
      .map((m, i) =>
        Decoration.inline(m.from, m.to, { class: first + i === current ? 'find-match find-current' : 'find-match' }),
      ),
  );
}

export interface FindOptions {
  onChange: (state: FindState) => void;
}

export const Find = Extension.create<FindOptions>({
  name: 'find',

  addOptions: () => ({ onChange: () => {} }),

  addProseMirrorPlugins() {
    const { onChange } = this.options;
    // A busca continua valendo quando outra peça é aberta (o estado do editor é refeito).
    let query = '';
    let exact = false;

    const build = (doc: PMNode, matches: FindMatch[], current: number): FindState => ({
      query,
      exact,
      matches,
      current,
      decorations: decorate(doc, matches, current),
    });
    const search = (doc: PMNode, pos: number) => {
      const matches = findMatches(doc, query, exact);
      return build(doc, matches, matchFrom(matches, pos));
    };

    return [
      new Plugin<FindState>({
        key: findKey,
        state: {
          init: (_config, { doc }) => search(doc, 0),
          apply(tr: Transaction, previous: FindState, _old: EditorState, state: EditorState): FindState {
            const meta = tr.getMeta(findKey) as FindMeta | undefined;
            const at = previous.matches[previous.current]?.from;
            if (meta?.type === 'search') {
              ({ query, exact } = meta);
              return search(state.doc, at ?? state.selection.from);
            }
            if (meta?.type === 'current') return build(state.doc, previous.matches, meta.index);
            if (meta?.type === 'from') return search(state.doc, meta.pos);
            if (!tr.docChanged || !query) return previous;
            return search(state.doc, at === undefined ? state.selection.from : tr.mapping.map(at));
          },
        },
        props: { decorations: (state) => findKey.getState(state)?.decorations },
        view: (view) => {
          let last = findKey.getState(view.state)!;
          return {
            update: () => {
              const state = findKey.getState(view.state)!;
              if (state === last) return;
              last = state;
              onChange(state);
            },
          };
        },
      }),
    ];
  },
});

const send = (view: EditorView, meta: FindMeta) =>
  view.dispatch(view.state.tr.setMeta(findKey, meta).setMeta('addToHistory', false));

/** Começa ou muda a busca; vazia, tira os destaques. */
export function setSearch(view: EditorView, query: string, exact: boolean): void {
  send(view, { type: 'search', query, exact });
}

/** Vai para o próximo achado (1) ou o anterior (-1), dando a volta na peça. */
export function stepMatch(view: EditorView, direction: 1 | -1): void {
  const { matches, current } = findKey.getState(view.state)!;
  if (matches.length === 0) return;
  send(view, { type: 'current', index: (current + direction + matches.length) % matches.length });
}

/** Seleciona o achado atual no texto, para continuar a escrever dali ao fechar a busca. */
export function selectCurrentMatch(view: EditorView): void {
  const { matches, current } = findKey.getState(view.state)!;
  const match = matches[current];
  if (match) view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, match.from, match.to)));
}

/** As marcações (corte) que cobrem o trecho inteiro: o texto novo as mantém. */
function sharedMarks(doc: PMNode, { from, to }: FindMatch): readonly Mark[] {
  let shared: readonly Mark[] | undefined;
  doc.nodesBetween(from, to, (node) => {
    if (node.isInline) shared = shared ? shared.filter((m) => m.isInSet(node.marks)) : node.marks;
  });
  return shared ?? [];
}

function replaceMatch(tr: Transaction, match: FindMatch, text: string): void {
  const marks = sharedMarks(tr.doc, match);
  if (text) tr.replaceWith(match.from, match.to, tr.doc.type.schema.text(text, marks));
  else tr.delete(match.from, match.to);
}

/** Substitui o achado atual e passa ao seguinte. Num nome de personagem, só passa ao seguinte. */
export function replaceCurrent(view: EditorView, text: string): boolean {
  const { matches, current } = findKey.getState(view.state)!;
  const match = matches[current];
  if (!match) return false;
  if (match.isName) {
    stepMatch(view, 1);
    return false;
  }
  const tr = closeHistory(view.state.tr);
  replaceMatch(tr, match, text);
  // Continua depois do texto novo, que pode conter a própria busca ("Rei" → "Rei Duncan").
  view.dispatch(tr.setMeta(findKey, { type: 'from', pos: match.from + text.length } satisfies FindMeta));
  return true;
}

/** Substitui todos os achados de uma vez (um só Ctrl+Z desfaz), menos os nomes de personagens. */
export function replaceAll(view: EditorView, text: string): { replaced: number; names: number } {
  const { matches } = findKey.getState(view.state)!;
  const replaceable = matches.filter((m) => !m.isName);
  const result = { replaced: replaceable.length, names: matches.length - replaceable.length };
  if (replaceable.length === 0) return result;
  const tr = closeHistory(view.state.tr);
  // De trás para a frente, as posições dos que faltam não mudam.
  for (const match of replaceable.reverse()) replaceMatch(tr, match, text);
  view.dispatch(tr);
  return result;
}
