import { describe, expect, it } from 'vitest';
import { addCharacter } from './characters';
import { newId } from './ids';
import { createPlay, type Play, type Speech } from './model';
import { changedRanges, currentRevision, deleteRevision, elementChanges, headingChanged, nextRevisionColor, startRevision } from './revisions';

/** Os trechos marcados, como texto, para os testes ficarem legíveis. */
function marked(before: string, after: string): string[] {
  return changedRanges(before, after).map(({ from, to }) => after.slice(from, to));
}

describe('changedRanges', () => {
  it('texto igual não tem mudanças', () => {
    expect(changedRanges('Dia tão feio.', 'Dia tão feio.')).toEqual([]);
  });

  it('marca palavras trocadas e acrescentadas', () => {
    expect(marked('Dia tão feio e tão belo eu nunca vi.', 'Dia tão feio e tão lindo eu jamais vi.')).toEqual(['lindo', 'jamais']);
    expect(marked('Dia feio.', 'Dia muito feio.')).toEqual(['muito']);
  });

  it('palavras vizinhas alteradas formam um trecho só', () => {
    expect(marked('Dia tão feio.', 'Dia muito muito feio.')).toEqual(['muito muito']);
  });

  it('palavra apagada marca a vizinha', () => {
    expect(marked('Dia tão feio.', 'Dia feio.')).toEqual(['feio.']);
    expect(marked('Dia tão feio.', 'Dia tão')).toEqual(['tão']);
  });

  it('juntar ou separar versos marca a palavra do lado', () => {
    expect(marked('Dia feio\ne belo.', 'Dia feio e belo.')).toEqual(['e']);
    expect(marked('Dia feio e belo.', 'Dia feio\ne belo.')).toEqual(['e']);
  });

  it('espaço a mais não conta como mudança', () => {
    expect(changedRanges('Dia feio.', 'Dia  feio. ')).toEqual([]);
  });

  it('texto apagado inteiro não tem onde marcar', () => {
    expect(changedRanges('Dia feio.', '')).toEqual([]);
  });
});

function sample(): { play: Play; speech: Speech } {
  const { play, character } = addCharacter(createPlay(), 'Macbeth');
  const speech: Speech = { id: newId(), type: 'speech', characterId: character.id, text: 'Dia tão feio.' };
  const act = play.acts[0]!;
  return { play: { ...play, acts: [{ ...act, scenes: [{ ...act.scenes[0]!, elements: [speech] }] }] }, speech };
}

describe('startRevision', () => {
  it('segue a sequência de cores e recomeça depois da última', () => {
    let play = sample().play;
    expect(currentRevision(play)).toBeNull();
    const colors: string[] = [];
    for (let i = 0; i < 9; i++) {
      play = startRevision(play, '2026-12-10');
      colors.push(currentRevision(play)!.color);
    }
    expect(colors).toEqual(['blue', 'pink', 'yellow', 'green', 'goldenrod', 'buff', 'salmon', 'cherry', 'blue']);
    expect(nextRevisionColor(play)).toBe('pink');
  });
});

describe('elementChanges e headingChanged', () => {
  it('sem revisão, nada é marcado', () => {
    const { play, speech } = sample();
    expect(elementChanges(play, speech)).toBeNull();
    expect(headingChanged(play, play.acts[0]!)).toBe(false);
  });

  it('marca o texto alterado depois de a revisão começar', () => {
    const { play, speech } = sample();
    const revised = startRevision(play, '2026-12-10');
    expect(elementChanges(revised, speech)).toBeNull();
    expect(elementChanges(revised, { ...speech, text: 'Dia muito feio.' })).toEqual({ added: false, head: false, text: [{ from: 4, to: 9 }] });
  });

  it('fala nova é toda da revisão; trocar personagem ou parentético marca o nome', () => {
    const { play, speech } = sample();
    const revised = startRevision(play, '2026-12-10');
    expect(elementChanges(revised, { ...speech, id: newId() })).toEqual({ added: true, head: true, text: [{ from: 0, to: 13 }] });
    expect(elementChanges(revised, { ...speech, parenthetical: 'baixo' })).toEqual({ added: false, head: true, text: [] });
    expect(elementChanges(revised, { ...speech, characterId: 'outro' })?.head).toBe(true);
  });

  it('marca título de ato ou cena alterado, lugar alterado e cena nova', () => {
    const { play } = sample();
    const revised = startRevision(play, '2026-12-10');
    const scene = revised.acts[0]!.scenes[0]!;
    expect(headingChanged(revised, scene)).toBe(false);
    expect(headingChanged(revised, { ...scene, title: 'Cena 2' })).toBe(true);
    expect(headingChanged(revised, { ...scene, place: 'Uma charneca' })).toBe(true);
    expect(headingChanged(revised, { ...scene, id: newId() })).toBe(true);
  });

  it('a nova revisão parte do texto atual: as marcas da anterior somem', () => {
    const { play, speech } = sample();
    const edited = { ...speech, text: 'Dia muito feio.' };
    let revised = startRevision(play, '2026-12-10');
    const act = revised.acts[0]!;
    revised = { ...revised, acts: [{ ...act, scenes: [{ ...act.scenes[0]!, elements: [edited] }] }] };
    expect(elementChanges(revised, edited)).not.toBeNull();
    expect(elementChanges(startRevision(revised, '2026-12-20'), edited)).toBeNull();
  });
});

describe('deleteRevision', () => {
  /** A peça com o texto da fala trocado. */
  function edit(play: Play, text: string): Play {
    const act = play.acts[0]!;
    const scene = act.scenes[0]!;
    return { ...play, acts: [{ ...act, scenes: [{ ...scene, elements: [{ ...(scene.elements[0] as Speech), text }] }] }] };
  }
  const speechOf = (play: Play) => play.acts[0]!.scenes[0]!.elements[0]!;

  it('sem revisão, não muda nada', () => {
    const { play } = sample();
    expect(deleteRevision(play)).toBe(play);
  });

  it('excluir a única revisão tira as marcas e mantém o texto', () => {
    const revised = edit(startRevision(sample().play, '2026-12-10'), 'Dia muito feio.');
    const deleted = deleteRevision(revised);
    expect(deleted.revisions).toBeUndefined();
    expect(speechOf(deleted).text).toBe('Dia muito feio.');
    expect(elementChanges(deleted, speechOf(deleted))).toBeNull();
  });

  it('a anterior volta a ser a atual, com as marcas dela e as da excluída', () => {
    let play = edit(startRevision(sample().play, '2026-12-10'), 'Dia muito feio.');
    play = edit(startRevision(play, '2026-12-20'), 'Dia muito feio e belo.');
    // Na rosa: "feio." virou "feio e belo.".
    expect(elementChanges(play, speechOf(play))?.text).toEqual([{ from: 10, to: 22 }]);

    const deleted = deleteRevision(play);
    expect(currentRevision(deleted)?.color).toBe('blue');
    expect(nextRevisionColor(deleted)).toBe('pink');
    // Comparado com o começo da azul: "muito" (da azul) e "feio e belo." (da rosa excluída), num trecho só.
    expect(elementChanges(deleted, speechOf(deleted))?.text).toEqual([{ from: 4, to: 22 }]);
  });
});
