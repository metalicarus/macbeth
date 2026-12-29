// @vitest-environment jsdom
import { Editor, type JSONContent } from '@tiptap/core';
import { UndoRedo } from '@tiptap/extensions/undo-redo';
import { afterEach, describe, expect, it } from 'vitest';
import { Find, findKey, findMatches, replaceAll, replaceCurrent, selectCurrentMatch, setSearch, stepMatch } from './find';
import { playExtensions } from './schema';

let editor: Editor;
afterEach(() => editor?.destroy());

const text = (value: string, cut = false): JSONContent => ({ type: 'text', text: value, ...(cut ? { marks: [{ type: 'cut' }] } : {}) });
const direction = (...content: JSONContent[]): JSONContent => ({ type: 'direction', content });
const speech = (cue: string, ...line: JSONContent[]): JSONContent => ({
  type: 'speech',
  content: [
    { type: 'speechCue', content: [text(cue)] },
    { type: 'speechLine', content: line },
  ],
});

function open(...content: JSONContent[]): void {
  editor = new Editor({ extensions: [...playExtensions, UndoRedo, Find], content: { type: 'doc', content } });
}

const found = (query: string, exact = false) =>
  findMatches(editor.state.doc, query, exact).map((m) => editor.state.doc.textBetween(m.from, m.to, undefined, '\n'));
const state = () => findKey.getState(editor.state)!;
const texts = () => {
  const all: string[] = [];
  editor.state.doc.descendants((node) => {
    if (node.isTextblock) all.push(node.textBetween(0, node.content.size, undefined, '\n'));
  });
  return all;
};

describe('findMatches', () => {
  it('procura em títulos, rubricas, nomes e falas', () => {
    open(
      { type: 'act', content: [text('A floresta')] },
      { type: 'scene', content: [text('Outra floresta')] },
      direction(text('Entra a Floresta.')),
      speech('Floresta', text('Sou a floresta.')),
    );
    expect(findMatches(editor.state.doc, 'floresta').map((m) => m.isName)).toEqual([false, false, false, true, false]);
  });

  it('ignora maiúsculas, acentos e o desenho das aspas, a menos que a busca seja exata', () => {
    open(direction(text('Você, VOCE e voce. D’água.')));
    expect(found('voce')).toEqual(['Você', 'VOCE', 'voce']);
    expect(found('VOCÊ')).toEqual(['Você', 'VOCE', 'voce']);
    expect(found("d'agua")).toEqual(['D’água']);
    expect(found('voce', true)).toEqual(['voce']);
  });

  it('acerta as posições com acento separado da letra, emoji e quebra de verso', () => {
    open(speech('Ana', text('🎭 a\u0301gua'), { type: 'hardBreak' }, text('e fogo')));
    expect(found('agua')).toEqual(['a\u0301gua']);
    expect(found('fogo')).toEqual(['fogo']);
  });

  it('acha o trecho que o corte divide em pedaços', () => {
    open(direction(text('a flo'), text('resta', true)));
    expect(found('floresta')).toEqual(['floresta']);
  });

  it('busca vazia, ou só com acento solto, não acha nada', () => {
    open(direction(text('Trovão.')));
    expect(found('')).toEqual([]);
    expect(found('\u0301')).toEqual([]);
  });
});

describe('achado atual', () => {
  it('começa no cursor, anda e dá a volta', () => {
    open(direction(text('rei')), direction(text('rei')), direction(text('rei')));
    editor.commands.setTextSelection(6);
    setSearch(editor.view, 'rei', false);
    expect(state().current).toBe(1);
    stepMatch(editor.view, 1);
    stepMatch(editor.view, 1);
    expect(state().current).toBe(0);
    stepMatch(editor.view, -1);
    expect(state().current).toBe(2);
    selectCurrentMatch(editor.view);
    expect(editor.state.selection.from).toBe(state().matches[2]!.from);
  });

  it('continua no mesmo trecho quando se escreve antes dele', () => {
    open(direction(text('rei')), direction(text('rei')));
    setSearch(editor.view, 'rei', false);
    stepMatch(editor.view, 1);
    editor.commands.insertContentAt(1, 'O rei e ');
    expect(state().matches).toHaveLength(3);
    expect(state().current).toBe(2);
  });

  it('destaca o atual de outro jeito, e nada com a busca vazia', () => {
    open(direction(text('rei e rei')));
    setSearch(editor.view, 'rei', false);
    expect(editor.view.dom.querySelectorAll('.find-match')).toHaveLength(2);
    expect(editor.view.dom.querySelectorAll('.find-current')).toHaveLength(1);
    setSearch(editor.view, '', false);
    expect(editor.view.dom.querySelectorAll('.find-match')).toHaveLength(0);
  });
});

describe('substituir', () => {
  it('troca o atual e passa ao seguinte, sem cair no texto recém-posto', () => {
    open(direction(text('O rei e o rei.')));
    setSearch(editor.view, 'rei', false);
    replaceCurrent(editor.view, 'rei Duncan');
    expect(texts()).toEqual(['O rei Duncan e o rei.']);
    expect(state().current).toBe(1);
  });

  it('não troca nomes de personagens', () => {
    open(speech('Bruxa', text('A bruxa.')));
    setSearch(editor.view, 'bruxa', false);
    expect(replaceCurrent(editor.view, 'fada')).toBe(false);
    expect(state().current).toBe(1);
    expect(replaceAll(editor.view, 'fada')).toEqual({ replaced: 1, names: 1 });
    expect(texts()).toEqual(['Bruxa', 'A fada.']);
  });

  it('um só desfazer volta todas as trocas, e só elas', () => {
    open(direction(text('rei, rei')), direction(text('rei')));
    editor.commands.insertContentAt(9, '!');
    setSearch(editor.view, 'rei', false);
    replaceAll(editor.view, 'rainha');
    expect(texts()).toEqual(['rainha, rainha!', 'rainha']);
    editor.commands.undo();
    expect(texts()).toEqual(['rei, rei!', 'rei']);
  });

  it('com texto vazio, apaga', () => {
    open(direction(text('muito, muito bem')));
    setSearch(editor.view, 'muito, ', false);
    replaceAll(editor.view, '');
    expect(texts()).toEqual(['muito bem']);
  });

  it('o trecho cortado continua cortado, até no fim do corte', () => {
    open(direction(text('Sai o '), text('velho rei', true), text(' agora')));
    setSearch(editor.view, 'rei', false);
    replaceAll(editor.view, 'conde');
    expect(editor.getJSON().content?.[0]?.content).toEqual([text('Sai o '), text('velho conde', true), text(' agora')]);
  });

  it('o que estava só em parte cortado não passa a ser corte', () => {
    open(direction(text('flo', true), text('resta')));
    setSearch(editor.view, 'floresta', false);
    replaceAll(editor.view, 'mata');
    expect(editor.getJSON().content?.[0]?.content).toEqual([text('mata')]);
  });
});
