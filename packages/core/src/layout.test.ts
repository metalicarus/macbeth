import { describe, expect, it } from 'vitest';
import { addCharacter } from './characters';
import { newId } from './ids';
import { layoutPlay, wrap, type LaidOutPage, type Line, type LayoutOptions } from './layout';
import { createPlay, type Act, type Play, type SceneElement, type Speech } from './model';
import { startRevision } from './revisions';

const text = (line: Line) => line.spans.map((s) => s.text).join('');
const pageTexts = (page: LaidOutPage) => page.lines.map(text);

const options = (overrides: Partial<LayoutOptions> = {}): LayoutOptions => ({
  charsPerLine: 30,
  linesPerPage: 12,
  labels: { continues: '(continua)', continued: '(cont.)', cast: 'Personagens' },
  ...overrides,
});

/** Peça sem folha de rosto, com um ato por lista de elementos. */
function playWith(characterNames: string[], ...acts: ((ids: Record<string, string>) => SceneElement[])[]): Play {
  let play = createPlay();
  const ids: Record<string, string> = {};
  for (const name of characterNames) {
    const added = addCharacter(play, name);
    play = added.play;
    ids[name] = added.character.id;
  }
  const builtActs: Act[] = acts.map((elements, i) => ({
    id: newId(),
    title: `Ato ${'I'.repeat(i + 1)}`,
    scenes: [{ id: newId(), title: 'Cena 1', elements: elements(ids) }],
  }));
  return { ...play, acts: builtActs };
}

const direction = (t: string): SceneElement => ({ id: newId(), type: 'direction', text: t });
const speech = (characterId: string, t: string, parenthetical?: string): SceneElement => ({
  id: newId(),
  type: 'speech',
  characterId,
  text: t,
  ...(parenthetical ? { parenthetical } : {}),
});

describe('wrap', () => {
  it('quebra por palavras sem passar da largura', () => {
    const lines = wrap([{ text: 'Dia tão feio e tão belo eu nunca vi' }], 12).map(text);
    expect(lines).toEqual(['Dia tão feio', 'e tão belo', 'eu nunca vi']);
    expect(lines.every((l) => l.length <= 12)).toBe(true);
  });

  it('mantém o estilo de cada trecho na mesma linha', () => {
    const [line] = wrap([{ text: 'MACBETH', bold: true }, { text: ' – Olá.' }], 30);
    expect(line?.spans).toEqual([{ text: 'MACBETH', bold: true }, { text: ' – Olá.' }]);
  });

  it('"\\n" força quebra, como nos versos', () => {
    expect(wrap([{ text: 'Dia tão feio\neu nunca vi.' }], 30).map(text)).toEqual(['Dia tão feio', 'eu nunca vi.']);
  });

  it('corta palavra maior que a linha', () => {
    expect(wrap([{ text: 'abcdefghij' }], 4).map(text)).toEqual(['abcd', 'efgh', 'ij']);
  });
});

describe('layoutPlay', () => {
  it('formata ato, cena, rubrica e fala Em linha', () => {
    const play = playWith(['Macbeth'], (c) => [
      direction('Trovão.'),
      speech(c.Macbeth!, 'Dia tão feio e tão belo.', 'baixo'),
    ]);
    const [page] = layoutPlay(play, options({ charsPerLine: 60 }));

    expect(page?.number).toBe(1);
    expect(pageTexts(page!)).toEqual(['ATO I', '', 'Cena 1', '', '(Trovão.)', '', 'MACBETH – (baixo) Dia tão feio e tão belo.']);
    expect(page?.lines[0]).toMatchObject({ align: 'center', spans: [{ bold: true }] });
    expect(page?.lines[6]?.spans).toEqual([
      { text: 'MACBETH', bold: true },
      { text: ' – ' },
      { text: '(baixo)', italic: true },
      { text: ' Dia tão feio e tão belo.' },
    ]);
  });

  it('com título, a primeira página é a folha de rosto, sem número', () => {
    const play = { ...playWith([], () => [direction('Escuro.')]), titlePage: { title: 'Macbeth', author: 'William Shakespeare' } };
    const pages = layoutPlay(play, options());

    expect(pages[0]?.number).toBeNull();
    expect(pageTexts(pages[0]!).filter(Boolean)).toEqual(['MACBETH', 'William Shakespeare']);
    expect(pages[1]?.number).toBe(1);
  });

  it('com folha de rosto e elenco, a página seguinte lista os personagens na ordem de entrada', () => {
    const base = playWith(['Duncan', 'Bruxa'], (ids) => [speech(ids.Bruxa!, 'Quando nos veremos?'), speech(ids.Duncan!, 'Que homem é aquele?')]);
    const play = {
      ...base,
      titlePage: { title: 'Macbeth', author: '' },
      characters: base.characters.map((c) => (c.name === 'Duncan' ? { ...c, description: 'rei da Escócia' } : c)),
    };
    const pages = layoutPlay(play, options());

    expect(pages[1]?.number).toBeNull();
    expect(pageTexts(pages[1]!)).toEqual(['PERSONAGENS', '', 'BRUXA', 'DUNCAN, rei da Escócia']);
    expect(pages[2]?.number).toBe(1);
  });

  it('elenco maior que uma página continua na seguinte, ainda sem número', () => {
    const names = Array.from({ length: 15 }, (_, i) => `Soldado ${i + 1}`);
    const play = { ...playWith(names, () => [direction('Escuro.')]), titlePage: { title: 'Macbeth', author: '' } };
    const pages = layoutPlay(play, options());

    expect(pages.map((p) => p.number)).toEqual([null, null, null, 1]);
    expect(pageTexts(pages[2]!)).toEqual(['SOLDADO 11', 'SOLDADO 12', 'SOLDADO 13', 'SOLDADO 14', 'SOLDADO 15']);
  });

  it('sem folha de rosto, não há página de personagens', () => {
    const play = playWith(['Duncan'], (ids) => [speech(ids.Duncan!, 'Que homem é aquele?')]);
    expect(layoutPlay(play, options())[0]?.number).toBe(1);
  });

  it('cada ato a partir do segundo começa em página nova', () => {
    const play = playWith([], () => [direction('Um.')], () => [direction('Dois.')]);
    const pages = layoutPlay(play, options());

    expect(pages.map((p) => p.number)).toEqual([1, 2]);
    expect(pageTexts(pages[1]!)[0]).toBe('ATO II');
  });

  it('título de cena não fica sozinho no pé da página', () => {
    // 9 linhas ocupadas antes da cena 2: sobraria espaço só para o título.
    const play = playWith([], () => [direction('a'), direction('b'), direction('c')]);
    play.acts[0]!.scenes.push({ id: newId(), title: 'Cena 2', elements: [direction('d')] });
    const pages = layoutPlay(play, options({ linesPerPage: 11 }));

    expect(pageTexts(pages[0]!)).not.toContain('Cena 2');
    expect(pageTexts(pages[1]!)[0]).toBe('Cena 2');
  });

  it('fala que não cabe é dividida com "(continua)" e "NOME (cont.)"', () => {
    const long = 'palavra '.repeat(30).trim();
    const play = playWith(['Macbeth'], (c) => [direction('Trovão.'), speech(c.Macbeth!, long)]);
    const pages = layoutPlay(play, options({ linesPerPage: 10 }));

    const first = pageTexts(pages[0]!);
    expect(first.at(-1)).toBe('(continua)');
    expect(first).toHaveLength(10);
    expect(pageTexts(pages[1]!)[0]).toBe('MACBETH (cont.)');

    const words = [...first, ...pageTexts(pages[1]!)].join(' ').match(/palavra/g);
    expect(words).toHaveLength(30);
  });

  it('fala curta que não cabe vai inteira para a página seguinte', () => {
    const play = playWith(['Macbeth'], (c) => [
      direction('a'),
      direction('b'),
      direction('c'),
      speech(c.Macbeth!, 'Uma fala de duas linhas inteiras aqui.'),
    ]);
    // Sobra uma linha só para a fala: não divide.
    const pages = layoutPlay(play, options({ linesPerPage: 11 }));

    expect(pageTexts(pages[1]!)[0]).toMatch(/^MACBETH – /);
    expect(pageTexts(pages[0]!)).not.toContain('(continua)');
  });

  it('nenhuma página passa do limite de linhas', () => {
    const play = playWith(['Macbeth', 'Banquo'], (c) =>
      Array.from({ length: 40 }, (_, i) => speech(i % 2 ? c.Macbeth! : c.Banquo!, 'texto '.repeat(i % 7 + 1).trim())),
    );
    const pages = layoutPlay(play, options());
    expect(pages.every((p) => p.lines.length <= 12)).toBe(true);
    expect(pages.map((p) => p.number)).toEqual(pages.map((_, i) => i + 1));
  });

  it('peça vazia gera uma página', () => {
    expect(layoutPlay(createPlay(), options())).toHaveLength(1);
  });
});

describe('cortes na paginação', () => {
  function playWithCuts(): Play {
    return playWith(['Macbeth', 'Banquo'], (c) => [
      { ...direction('Trovão. Entram as Bruxas.'), cuts: [{ from: 0, to: 8 }] },
      { ...speech(c.Macbeth!, 'Dia tão feio e tão belo eu nunca vi.'), cuts: [{ from: 13, to: 24 }] },
      { ...speech(c.Banquo!, 'Fala cortada inteira.'), cuts: [{ from: 0, to: 21 }] },
      direction('Saem.'),
    ]);
  }

  it('por padrão os trechos cortados somem, e o que foi cortado inteiro some por completo', () => {
    const [page] = layoutPlay(playWithCuts(), options({ charsPerLine: 60 }));
    expect(pageTexts(page!)).toEqual([
      'ATO I',
      '',
      'Cena 1',
      '',
      '(Entram as Bruxas.)',
      '',
      'MACBETH – Dia tão feio eu nunca vi.',
      '',
      '(Saem.)',
    ]);
  });

  it('na cópia da direção os cortes saem riscados, e a fala cortada inteira é riscada até no nome', () => {
    const [page] = layoutPlay(playWithCuts(), options({ charsPerLine: 60, cuts: 'strike' }));
    const texts = pageTexts(page!);

    expect(texts).toContain('MACBETH – Dia tão feio e tão belo eu nunca vi.');
    expect(texts).toContain('BANQUO – Fala cortada inteira.');

    const macbeth = page!.lines.find((l) => text(l).startsWith('MACBETH'))!;
    expect(macbeth.spans.filter((s) => s.struck).map((s) => s.text.trim())).toEqual(['e tão belo']);

    const banquo = page!.lines.find((l) => text(l).startsWith('BANQUO'))!;
    expect(banquo.spans.every((s) => s.struck)).toBe(true);
  });
});

describe('idioma da peça na paginação', () => {
  it('põe os nomes em maiúsculas segundo a língua da peça', () => {
    // Em turco, "i" minúsculo vira "İ" com ponto.
    const base = playWith(['Kiral'], (c) => [speech(c.Kiral!, 'Merhaba.')]);
    const turkish = { ...base, titlePage: { ...base.titlePage, language: 'tr' } };

    expect(pageTexts(layoutPlay(base, options({ charsPerLine: 60 }))[0]!)).toContain('KIRAL – Merhaba.');
    expect(pageTexts(layoutPlay(turkish, options({ charsPerLine: 60 }))[0]!)).toContain('KİRAL – Merhaba.');
  });
});

describe('formatação Centralizado', () => {
  const centered = (play: Play): Play => ({ ...play, format: 'centered' });
  const find = (lines: Line[], t: string) => lines.find((line) => text(line) === t);

  it('nome e parentético centralizados, texto na margem e rubrica recuada', () => {
    const play = centered(playWith(['Macbeth'], (c) => [direction('Trovão.'), speech(c.Macbeth!, 'Dia tão feio.', 'baixo')]));
    const lines = layoutPlay(play, options())[0]!.lines;

    expect(find(lines, '(Trovão.)')?.indent).toBe(10);
    expect(find(lines, 'MACBETH')?.align).toBe('center');
    expect(find(lines, '(baixo)')?.align).toBe('center');
    expect(find(lines, 'Dia tão feio.')?.align).toBe('left');
    expect(pageTexts(layoutPlay(play, options())[0]!).slice(-3)).toEqual(['MACBETH', '(baixo)', 'Dia tão feio.']);
  });

  it('o nome não fica no pé da página sem ao menos duas linhas do texto', () => {
    const long = 'palavra '.repeat(18).trim();
    const play = centered(
      playWith(['Macbeth'], (c) => [direction('a'), direction('b'), direction('c'), speech(c.Macbeth!, long, 'baixo')]),
    );
    const pages = layoutPlay(play, options());

    expect(pageTexts(pages[0]!)).not.toContain('MACBETH');
    expect(pageTexts(pages[1]!).slice(0, 2)).toEqual(['MACBETH', '(baixo)']);
  });

  it('fala dividida continua com as marcas centralizadas', () => {
    const long = 'palavra '.repeat(30).trim();
    const play = centered(playWith(['Macbeth'], (c) => [speech(c.Macbeth!, long)]));
    const pages = layoutPlay(play, options());

    expect(pages[0]!.lines.at(-1)).toMatchObject({ align: 'center', spans: [{ text: '(continua)' }] });
    expect(pages[1]!.lines[0]).toMatchObject({ align: 'center', spans: [{ text: 'MACBETH (cont.)' }] });
    expect([...pageTexts(pages[0]!), ...pageTexts(pages[1]!)].join(' ').match(/palavra/g)).toHaveLength(30);
  });
});

describe('revisões na paginação', () => {
  /** A peça depois de começar uma revisão e trocar o texto do elemento `index` do primeiro ato. */
  function revise(play: Play, index: number, change: (element: SceneElement) => SceneElement | null): Play {
    const revised = startRevision(play, '2026-12-10');
    const act = revised.acts[0]!;
    const scene = act.scenes[0]!;
    const elements = scene.elements.flatMap((e, i) => (i === index ? [change(e)].filter((x) => x !== null) : [e]));
    return { ...revised, acts: [{ ...act, scenes: [{ ...scene, elements }] }, ...revised.acts.slice(1)] };
  }
  const revisedTexts = (pages: LaidOutPage[]) => pages.flatMap((p) => p.lines.filter((l) => l.revised).map(text));
  const labels = { ...options().labels, revisions: ['Revisão azul – 10/12/2026'] };

  it('sem revisão, nenhuma linha é marcada e as páginas não têm cabeçalho', () => {
    const pages = layoutPlay(playWith(['Macbeth'], (c) => [speech(c.Macbeth!, 'Dia tão feio.')]), options());
    expect(revisedTexts(pages)).toEqual([]);
    expect(pages[0]!.header).toBeUndefined();
  });

  it('marca só as linhas com texto alterado', () => {
    const long = 'Dia tão feio e tão belo eu nunca vi. Dia tão feio e tão belo eu nunca vi.';
    const play = playWith(['Macbeth'], (c) => [speech(c.Macbeth!, long), direction('Trovão.')]);
    const pages = layoutPlay(
      revise(play, 0, (e) => ({ ...e, text: long.replace('nunca vi. Dia', 'jamais vi. Dia') })),
      options({ labels }),
    );
    expect(revisedTexts(pages)).toEqual(['belo eu jamais vi. Dia tão']);
    expect(pages[0]!.header).toBe('Revisão azul – 10/12/2026');
  });

  it('trocar o parentético marca o nome; fala nova é marcada inteira', () => {
    const play = playWith(['Macbeth'], (c) => [speech(c.Macbeth!, 'Dia tão feio.')]);
    expect(revisedTexts(layoutPlay(revise(play, 0, (e) => ({ ...e, parenthetical: 'baixo' })), options()))).toEqual([
      'MACBETH – (baixo) Dia tão',
    ]);
    expect(revisedTexts(layoutPlay(revise(play, 0, (e) => ({ ...e, id: newId() })), options()))).toEqual(['MACBETH – Dia tão feio.']);
  });

  it('no Centralizado, marca o nome e só as linhas alteradas do texto', () => {
    const play = { ...playWith(['Macbeth'], (c) => [speech(c.Macbeth!, 'Dia tão feio e tão belo eu nunca vi.')]), format: 'centered' as const };
    const pages = layoutPlay(revise(play, 0, (e) => ({ ...e, characterId: (e as Speech).characterId, parenthetical: 'baixo' })), options());
    expect(revisedTexts(pages)).toEqual(['MACBETH', '(baixo)']);
  });

  it('marca título de cena alterado', () => {
    const play = playWith(['Macbeth'], (c) => [speech(c.Macbeth!, 'Dia tão feio.')]);
    const revised = startRevision(play, '2026-12-10');
    const act = revised.acts[0]!;
    const changed = { ...revised, acts: [{ ...act, scenes: [{ ...act.scenes[0]!, title: 'Cena 2' }] }] };
    expect(revisedTexts(layoutPlay(changed, options()))).toEqual(['Cena 2']);
  });

  it('cortar um trecho não deixa espaço duplo', () => {
    const play = playWith(['Macbeth'], (c) => [{ ...speech(c.Macbeth!, 'Dia tão feio.'), cuts: [{ from: 4, to: 7 }] }]);
    expect(pageTexts(layoutPlay(play, options())[0]!)).toContain('MACBETH – Dia feio.');
  });

  it('a folha de rosto lista as revisões no pé', () => {
    const play = { ...playWith(['Macbeth'], (c) => [speech(c.Macbeth!, 'Dia.')]), titlePage: { title: 'Macbeth', author: '' } };
    const cover = layoutPlay(play, options({ labels: { ...labels, revisions: ['Revisão azul – 10/12/2026', 'Revisão rosa – 20/12/2026'] } }))[0]!;
    expect(cover.lines).toHaveLength(12);
    expect(pageTexts(cover).slice(-2)).toEqual(['Revisão azul – 10/12/2026', 'Revisão rosa – 20/12/2026']);
    expect(cover.header).toBeUndefined();
  });
});
