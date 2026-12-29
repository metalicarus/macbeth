import { countSpeeches, fountainToPlay, playToFountain, type Play } from '@macbeth/core';
import { describe, expect, it } from 'vitest';
import { docToPlay, playToDoc } from '../editor/convert';
import { examplePlay } from '.';

describe('peça de exemplo', () => {
  it('é Macbeth inteira, em inglês, na formatação Centralizado', async () => {
    const play = await examplePlay();
    expect(play.titlePage).toEqual({ title: 'Macbeth', author: 'William Shakespeare', language: 'en' });
    expect(play.format).toBe('centered');
    expect(play.acts).toHaveLength(5);
    expect(play.acts.flatMap((a) => a.scenes)).toHaveLength(28);
    // Todo personagem cadastrado fala ao menos uma vez.
    const counts = countSpeeches(play);
    expect(play.characters.every((c) => (counts.get(c.id) ?? 0) > 0)).toBe(true);
  });

  it('passa pelo editor sem perder nada', async () => {
    const play = await examplePlay();
    expect(docToPlay(playToDoc(play), play)).toEqual(play);
  });

  it('vai para Fountain e volta com o mesmo texto', async () => {
    const lines = (play: Play) => {
      const names = new Map(play.characters.map((c) => [c.id, c.name.toUpperCase()]));
      return play.acts.flatMap((act) => [
        act.title,
        ...act.scenes.flatMap((scene) => [
          [scene.title, scene.place].filter(Boolean).join(' – '),
          ...scene.elements.map((e) =>
            e.type === 'direction' ? `rubrica: ${e.text}` : `${names.get(e.characterId)} (${e.parenthetical ?? ''}): ${e.text}`,
          ),
        ]),
      ]);
    };
    const play = await examplePlay();
    expect(lines(fountainToPlay(playToFountain(play)))).toEqual(lines(play));
  });

  it('cada abertura devolve uma cópia nova', async () => {
    const first = await examplePlay();
    first.titlePage.title = 'Outra';
    expect((await examplePlay()).titlePage.title).toBe('Macbeth');
  });
});
