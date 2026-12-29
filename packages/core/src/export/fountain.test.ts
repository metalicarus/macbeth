import { describe, expect, it } from 'vitest';
import { PlayBuilder } from '../import/builder';
import { fountainToPlay } from '../import/fountain';
import type { Play, SceneElement } from '../model';
import { playToFountain } from './fountain';

/** O que importa na ida e volta: a peça sem ids nem cores, com os nomes em maiúsculas. */
function content(play: Play) {
  const names = new Map(play.characters.map((c) => [c.id, c.name.toUpperCase()]));
  return play.acts.map((act) => ({
    title: act.title,
    scenes: act.scenes.map((scene) => ({
      title: scene.title,
      elements: scene.elements.map((e) =>
        e.type === 'direction' ? { text: e.text } : { name: names.get(e.characterId), parenthetical: e.parenthetical, text: e.text },
      ),
    })),
  }));
}

function build(write: (b: PlayBuilder) => void): Play {
  const builder = new PlayBuilder();
  write(builder);
  return builder.build();
}

const elementsOf = (play: Play): SceneElement[] => play.acts.flatMap((a) => a.scenes.flatMap((s) => s.elements));
const back = (play: Play) => fountainToPlay(playToFountain(play));

describe('playToFountain', () => {
  it('escreve folha de rosto, atos, cenas, falas e rubricas', () => {
    const play = build((b) => {
      b.titlePage({ title: 'Macbeth', subtitle: 'Tragédia em cinco atos', author: 'William Shakespeare' });
      b.act('Ato I');
      b.scene('Cena 3 – Uma charneca');
      b.direction('Trovão. Entram as três Bruxas.');
      b.speech('Macbeth', 'Dia tão feio e tão belo\neu nunca vi.', 'a Banquo');
      b.speech('Lady Macbeth', 'Vem, noite espessa.');
    });

    expect(playToFountain(play)).toBe(`Title: Macbeth
Subtitle: Tragédia em cinco atos
Author: William Shakespeare

# Ato I

.Cena 3 – Uma charneca

Trovão. Entram as três Bruxas.

MACBETH
(a Banquo)
Dia tão feio e tão belo
eu nunca vi.

LADY MACBETH
Vem, noite espessa.
`);
    expect(back(play).titlePage).toEqual(play.titlePage);
    expect(content(back(play))).toEqual(content(play));
  });

  it('rubricas que pareceriam outra coisa voltam como rubricas', () => {
    const texts = [
      'Nota: a cena é escura.',
      'BLACKOUT',
      'BLACKOUT.',
      'Ato II começa com a cortina fechada.',
      'Cena 3 em silêncio.',
      'INT. do castelo, à noite.',
      '# de tiros',
      '...e ele sai.',
      '.ponto',
      '> seta <',
      '=== fim ===',
      '@ arroba',
      '!Pá',
      'CORTA TO:',
      'Dois versos\nde rubrica.',
      'Um *asterisco*, um_sublinhado, /* e */ e [[colchetes]] [[[três]]].',
      'Uma \\ e uma \\* barra.',
    ];
    const play = build((b) => texts.forEach((text) => b.direction(text)));
    expect(elementsOf(back(play)).map((e) => e.text)).toEqual(texts);
  });

  it('nomes que não pareceriam personagem vão com @', () => {
    const names = ['Sr.', 'Ato I', 'Est. Real', 'Um personagem de nome tão comprido que passa do limite', '1ª Bruxa', '#2'];
    const play = build((b) => names.forEach((name) => b.speech(name, 'Olá.')));
    const text = playToFountain(play);
    expect(text).toContain('@SR.\n');
    expect(text).toContain('\n1ª BRUXA\n');
    expect(content(back(play))).toEqual(content(play));
  });

  it('usa as maiúsculas da língua da peça', () => {
    const play = build((b) => b.speech('Işık', 'Merhaba.'));
    play.titlePage.language = 'tr';
    expect(playToFountain(play)).toContain('IŞIK\n');
  });

  it('mantém o verso vazio no meio da fala', () => {
    const play = build((b) => {
      b.speech('Macbeth', 'Amanhã,\n\n\ne amanhã.');
      b.speech('Seyton', 'A rainha morreu.');
    });
    expect(content(back(play))).toEqual(content(play));
  });

  it('atos e cenas sem título continuam separados', () => {
    const play = build((b) => {
      b.speech('A', 'Um.');
      b.scene('');
      b.speech('A', 'Dois.');
      b.act('');
      b.scene('');
      b.speech('A', 'Três.');
      b.scene('– sem número');
      b.speech('A', 'Quatro.');
    });
    expect(content(back(play))).toEqual(content(play));
  });

  it('deixa de fora os trechos cortados', () => {
    const play = build((b) => {
      b.speech('Macbeth', 'Sai, sai, vela breve!');
      b.speech('Macbeth', 'Primeiro verso\nsegundo verso\nterceiro verso');
      b.speech('Banquo', 'Fala inteira cortada.', 'baixo');
      b.direction('Rubrica cortada.');
    });
    const [words, verse, whole, direction] = elementsOf(play);
    words!.cuts = [{ from: 5, to: 9 }];
    verse!.cuts = [{ from: 15, to: 28 }];
    whole!.cuts = [{ from: 0, to: whole!.text.length }];
    direction!.cuts = [{ from: 0, to: direction!.text.length }];

    expect(playToFountain(play)).toBe('MACBETH\nSai, vela breve!\n\nMACBETH\nPrimeiro verso\nterceiro verso\n');
  });

  it('deixa de fora as notas e as falas ainda sem texto', () => {
    const play = build((b) => {
      b.speech('Macbeth', 'Olá.');
      b.speech('Banquo', '');
      b.speech('Banquo', '', 'em silêncio');
      b.direction(' ');
    });
    elementsOf(play)[0]!.notes = [{ id: 'n', text: 'segredo', createdAt: '2026-01-01T00:00:00.000Z' }];
    expect(playToFountain(play)).toBe('MACBETH\nOlá.\n\nBANQUO\n(em silêncio)\n');
  });
});
