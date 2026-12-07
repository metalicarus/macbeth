import { changedRanges, normalizeName, type Id, type RevisionBase } from '@macbeth/core';
import { Extension } from '@tiptap/core';
import type { Node as PMNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet, type EditorView } from '@tiptap/pm/view';

/*
 * Marcas da revisão atual no editor: o texto alterado ganha um fundo na cor
 * da revisão (classe "rev-text") e o elemento, uma barra na margem (classe
 * "revised"). A comparação é a mesma do PDF (changedRanges), feita contra o
 * texto guardado quando a revisão começou.
 *
 * Só se recalcula o que mudou: os nós do ProseMirror não mudam de identidade
 * enquanto o conteúdo é o mesmo, então o resultado de cada um fica guardado.
 */

export interface RevisionMarksOptions {
  /** O texto do começo da revisão atual; sem revisão, nada é marcado. */
  base: () => RevisionBase | undefined;
  /**
   * Nome atual do personagem. A fala compara o nome digitado com o do
   * personagem que ela tinha: renomear no cadastro não conta como mudança.
   */
  characterName: (id: Id) => string | undefined;
}

const key = new PluginKey('revisionMarks');

/** Redesenha as marcas (uma revisão começou ou outro arquivo foi aberto). */
export function redrawRevisionMarks(view: EditorView): void {
  view.dispatch(view.state.tr.setMeta(key, true).setMeta('addToHistory', false));
}

/** Texto do bloco, com as quebras de verso como "\n": cada caractere ocupa uma posição no documento. */
function blockText(block: PMNode): string {
  let text = '';
  block.forEach((child) => (text += child.isText ? child.text! : '\n'));
  return text;
}

/** Uma marca, com posições relativas ao começo do elemento. */
interface Mark {
  from: number;
  to: number;
  /** Marca o elemento inteiro (a barra na margem), não um trecho do texto. */
  whole?: boolean;
}

function elementMarks(node: PMNode, base: RevisionBase, characterName: RevisionMarksOptions['characterName']): Mark[] {
  const before = base[node.attrs.id as string];
  const marks: Mark[] = [];
  let changed = !before;

  const markText = (block: PMNode, start: number, previous: string | undefined) => {
    const text = blockText(block);
    const ranges = previous === undefined ? (text ? [{ from: 0, to: text.length }] : []) : changedRanges(previous, text);
    for (const { from, to } of ranges) marks.push({ from: start + 1 + from, to: start + 1 + to });
    if (previous !== undefined && previous !== text) changed = true;
  };

  switch (node.type.name) {
    case 'act':
    case 'scene': {
      const place = (node.attrs.place as string | null) ?? '';
      if (before && (before.title !== node.textContent || (before.place ?? '') !== place)) changed = true;
      if (changed && node.content.size > 0) marks.push({ from: 1, to: 1 + node.content.size });
      break;
    }
    case 'direction':
      markText(node, 0, before?.text);
      break;
    case 'speech':
      node.forEach((part, offset) => {
        if (part.type.name === 'speechLine') {
          markText(part, 1 + offset, before?.text);
          return;
        }
        // Personagem trocado ou parentético alterado: a parte inteira é marcada.
        const differs =
          !before ||
          (part.type.name === 'speechCue'
            ? normalizeName(part.textContent) !== normalizeName((before.characterId && characterName(before.characterId)) || '')
            : part.textContent !== (before.parenthetical ?? ''));
        if (differs && part.content.size > 0) {
          marks.push({ from: 2 + offset, to: 2 + offset + part.content.size });
        }
        if (differs) changed = true;
      });
      // Parentético apagado: o nó some, mas a fala mudou.
      if (before?.parenthetical && !node.content.content.some((p) => p.type.name === 'speechParenthetical')) changed = true;
      break;
  }

  if (changed) marks.push({ from: 0, to: node.nodeSize, whole: true });
  return marks;
}

export const RevisionMarks = Extension.create<RevisionMarksOptions>({
  name: 'revisionMarks',

  addOptions: () => ({ base: () => undefined, characterName: () => undefined }),

  addProseMirrorPlugins() {
    const { base, characterName } = this.options;
    let cacheBase: RevisionBase | undefined;
    let cache = new WeakMap<PMNode, Mark[]>();

    return [
      new Plugin({
        key,
        props: {
          decorations: (state) => {
            const current = base();
            if (!current) return DecorationSet.empty;
            if (current !== cacheBase) {
              cacheBase = current;
              cache = new WeakMap();
            }
            const decorations: Decoration[] = [];
            state.doc.forEach((node, offset) => {
              let marks = cache.get(node);
              if (!marks) {
                marks = elementMarks(node, current, characterName);
                cache.set(node, marks);
              }
              for (const { from, to, whole } of marks) {
                decorations.push(
                  whole
                    ? Decoration.node(offset + from, offset + to, { class: 'revised' })
                    : Decoration.inline(offset + from, offset + to, { class: 'rev-text' }),
                );
              }
            });
            return DecorationSet.create(state.doc, decorations);
          },
        },
      }),
    ];
  },
});
