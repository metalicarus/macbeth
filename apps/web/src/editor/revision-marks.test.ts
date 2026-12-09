// @vitest-environment jsdom
import { addCharacter, createPlay, newId, revisionBase, startRevision, type Play, type RevisionBase } from '@macbeth/core';
import { Editor } from '@tiptap/core';
import { afterEach, describe, expect, it } from 'vitest';
import { docToPlay, playToDoc } from './convert';
import { redrawRevisionMarks, RevisionMarks } from './revision-marks';
import { playExtensions } from './schema';

let editor: Editor;
afterEach(() => editor?.destroy());

function samplePlay(): Play {
  const { play, character } = addCharacter(createPlay(), 'Macbeth');
  const act = play.acts[0]!;
  const elements = [
    { id: newId(), type: 'direction' as const, text: 'Trovão.' },
    { id: newId(), type: 'speech' as const, characterId: character.id, text: 'Dia tão feio.' },
  ];
  return { ...play, acts: [{ ...act, scenes: [{ ...act.scenes[0]!, elements }] }] };
}

/** Abre a peça no editor; `base` é o texto do começo da revisão (pode mudar depois). */
function open(play: Play, base: { current?: RevisionBase }): void {
  editor = new Editor({
    extensions: [
      ...playExtensions,
      RevisionMarks.configure({ base: () => base.current, characterName: (id) => play.characters.find((c) => c.id === id)?.name }),
    ],
    content: playToDoc(play),
  });
}

const marked = () => [...editor.view.dom.querySelectorAll('.rev-text')].map((el) => el.textContent);
const revised = () => editor.view.dom.querySelectorAll('.revised').length;

/** Troca o primeiro `from` do documento por `to`. */
function replace(from: string, to: string): void {
  let at = -1;
  editor.state.doc.descendants((node, pos) => {
    if (at < 0 && node.isText && node.text!.includes(from)) at = pos + node.text!.indexOf(from);
  });
  editor.view.dispatch(editor.state.tr.insertText(to, at, at + from.length));
}

describe('RevisionMarks', () => {
  it('sem revisão, nada é marcado', () => {
    open(samplePlay(), {});
    replace('tão', 'muito');
    expect(marked()).toEqual([]);
    expect(revised()).toBe(0);
  });

  it('marca o texto alterado e o elemento, e desmarca ao voltar ao original', () => {
    const play = startRevision(samplePlay(), '2026-12-10');
    open(play, { current: revisionBase(play) });
    expect(revised()).toBe(0);

    replace('tão', 'muito');
    expect(marked()).toEqual(['muito']);
    expect(revised()).toBe(1);

    replace('muito', 'tão');
    expect(marked()).toEqual([]);
    expect(revised()).toBe(0);
  });

  it('marca personagem trocado e parentético novo', () => {
    const play = startRevision(samplePlay(), '2026-12-10');
    open(play, { current: revisionBase(play) });
    replace('Macbeth', 'Banquo');
    expect(marked()).toEqual(['Banquo']);
    expect(revised()).toBe(1);
  });

  it('elemento novo é marcado inteiro', () => {
    const play = startRevision(samplePlay(), '2026-12-10');
    open(play, { current: revisionBase(play) });
    const end = editor.state.doc.content.size;
    editor.view.dispatch(editor.state.tr.insert(end, editor.schema.nodes.direction!.create({ id: newId() }, editor.schema.text('Sai.'))));
    expect(marked()).toEqual(['Sai.']);
    expect(revised()).toBe(1);
  });

  it('começar outra revisão apaga as marcas da anterior', () => {
    const play = startRevision(samplePlay(), '2026-12-10');
    const base = { current: revisionBase(play) };
    open(play, base);
    replace('tão', 'muito');
    expect(revised()).toBe(1);

    base.current = revisionBase(startRevision(docToPlay(editor.getJSON(), play), '2026-12-20'));
    redrawRevisionMarks(editor.view);
    expect(revised()).toBe(0);
  });
});
