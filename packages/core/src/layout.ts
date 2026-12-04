import { isFullyCut, normalizeCuts } from './annotations';
import { charactersByAppearance } from './characters';
import { playFormat, playLanguage, type Play, type SceneElement, type Speech, type TextRange } from './model';
import { elementChanges, headingChanged, type ElementChanges } from './revisions';

/*
 * Paginação da peça para impressão, nas formatações Em linha e Centralizado.
 *
 * O texto usa uma fonte monoespaçada, então tudo é medido em caracteres e
 * linhas: quem desenha o PDF só converte para pontos. Isso mantém as regras
 * de página aqui, testáveis e independentes de biblioteca de PDF:
 *
 *   - cada ato (a partir do segundo) começa em página nova;
 *   - título de ato ou cena nunca fica sozinho no pé da página;
 *   - fala que não cabe é dividida, com "(continua)" no pé e
 *     "NOME (cont.)" no alto da página seguinte; no Centralizado, o nome
 *     (e o parentético) não fica no pé sem ao menos duas linhas do texto;
 *   - com folha de rosto, vem logo depois a página de personagens (nome e
 *     descrição, na ordem em que cada um entra em cena);
 *   - as páginas são numeradas, menos a folha de rosto e a de personagens;
 *   - os cortes somem (versão do espetáculo) ou saem riscados (cópia da
 *     direção); fala ou rubrica cortada inteira some por completo;
 *   - durante uma revisão, as linhas com algo alterado nela são marcadas
 *     (o asterisco na margem), as páginas numeradas levam a revisão no
 *     alto e a folha de rosto lista todas as revisões.
 */

export interface Span {
  text: string;
  bold?: boolean;
  italic?: boolean;
  /** Trecho cortado, impresso riscado na cópia da direção. */
  struck?: boolean;
  /** Trecho alterado na revisão atual. */
  revised?: boolean;
}

/** Uma linha impressa. Sem spans, é uma linha em branco. */
export interface Line {
  spans: Span[];
  align?: 'left' | 'center';
  /** Recuo à esquerda, em caracteres (as rubricas do Centralizado). */
  indent?: number;
  /** Tem algo alterado na revisão atual: leva o asterisco na margem. */
  revised?: boolean;
}

export interface LaidOutPage {
  /** Número impresso no alto da página; `null` na folha de rosto. */
  number: number | null;
  /** A revisão atual, impressa no alto das páginas numeradas. */
  header?: string;
  lines: Line[];
}

export interface LayoutOptions {
  charsPerLine: number;
  linesPerPage: number;
  /**
   * Textos que dependem da língua da interface. `revisions`: cada revisão
   * da peça já por extenso ("Revisão azul – 10/12/2026"), da primeira à atual.
   */
  labels: { continues: string; continued: string; cast: string; revisions?: string[] };
  /** Cortes: somem (padrão, versão do espetáculo) ou saem riscados (cópia da direção). */
  cuts?: 'omit' | 'strike';
}

interface Block {
  lines: Line[];
  /** Começa numa página nova (atos a partir do segundo). */
  pageBreak?: boolean;
  /** Não pode ficar no pé da página sem o começo do bloco seguinte. */
  keepWithNext?: boolean;
  /** Nome do personagem (em maiúsculas), para continuar a fala na página seguinte. */
  speaker?: string;
  /** Linhas do começo que não se separam do texto (nome e parentético, no Centralizado). */
  head?: number;
  /** Fala no Centralizado: as linhas de continuação também saem centralizadas. */
  centered?: boolean;
}

const BLANK: Line = { spans: [] };

/** Quebra os spans em linhas de até `width` caracteres. "\n" força quebra. */
export function wrap(spans: Span[], width: number, align: Line['align'] = 'left'): Line[] {
  const lines: Line[] = [];
  let current: Span[] = [];
  let length = 0;

  const push = () => {
    // Espaços no fim da linha não aparecem na impressão.
    const last = current.at(-1);
    if (last) last.text = last.text.trimEnd();
    const spans = current.filter((s) => s.text);
    lines.push({ spans, align, ...(spans.some((s) => s.revised) ? { revised: true } : {}) });
    current = [];
    length = 0;
  };
  const add = (text: string, style: Omit<Span, 'text'>) => {
    const last = current.at(-1);
    if (last && last.bold === style.bold && last.italic === style.italic && last.struck === style.struck && last.revised === style.revised) {
      last.text += text;
    }
    else current.push({ text, ...style });
    length += text.length;
  };

  for (const span of spans) {
    const style = {
      ...(span.bold ? { bold: true } : {}),
      ...(span.italic ? { italic: true } : {}),
      ...(span.struck ? { struck: true } : {}),
      ...(span.revised ? { revised: true } : {}),
    };
    span.text.split('\n').forEach((segment, i) => {
      if (i > 0) push();
      for (const token of segment.match(/\s+|\S+/g) ?? []) {
        if (/^\s+$/.test(token)) {
          // Um espaço só, mesmo quando o anterior veio no fim do trecho de antes.
          if (length > 0 && length + 1 <= width && !current.at(-1)?.text.endsWith(' ')) add(' ', style);
          continue;
        }
        let word = token;
        if (length + word.length > width && length > 0) push();
        // Palavra maior que a linha inteira é cortada.
        while (word.length > width) {
          add(word.slice(0, width), style);
          push();
          word = word.slice(width);
        }
        add(word, style);
      }
    });
  }
  if (current.length > 0 || lines.length === 0) push();
  return lines;
}

const inRanges = (ranges: readonly TextRange[], from: number, to: number) => ranges.some((r) => r.from < to && from < r.to);

/** O texto da fala ou rubrica, sem os cortes ou com eles riscados, e com os trechos revisados. */
function textSpans(element: SceneElement, cuts: 'omit' | 'strike', italic: boolean, revised: readonly TextRange[] = []): Span[] {
  const style = italic ? { italic: true } : {};
  const cut = normalizeCuts(element.cuts ?? [], element.text.length);
  const edges = new Set([0, element.text.length, ...[...cut, ...revised].flatMap((r) => [r.from, r.to])]);
  const points = [...edges].filter((p) => p >= 0 && p <= element.text.length).sort((a, b) => a - b);

  const spans: Span[] = [];
  for (let k = 0; k + 1 < points.length; k++) {
    const [from, to] = [points[k]!, points[k + 1]!];
    const isCut = inRanges(cut, from, to);
    if (isCut && cuts === 'omit') continue;
    spans.push({
      text: element.text.slice(from, to),
      ...style,
      ...(isCut ? { struck: true } : {}),
      ...(inRanges(revised, from, to) ? { revised: true } : {}),
    });
  }
  return spans.length > 0 ? spans : [{ text: '', ...style }];
}

/** `speaker` já vem em maiúsculas, na língua da peça. */
function speechSpans(speech: Speech, speaker: string, cuts: 'omit' | 'strike', changes: ElementChanges | null): Span[] {
  // Na cópia da direção, a fala cortada inteira sai riscada também no nome.
  const struck = cuts === 'strike' && isFullyCut(speech) ? { struck: true } : {};
  const head = { ...struck, ...(changes?.head ? { revised: true } : {}) };
  return [
    { text: speaker, bold: true, ...head },
    { text: ' – ', ...struck },
    ...(speech.parenthetical ? [{ text: `(${speech.parenthetical})`, italic: true, ...head }, { text: ' ', ...struck }] : []),
    ...textSpans(speech, cuts, false, changes?.text),
  ];
}

/*
 * Centralizado, o padrão em inglês:
 *                 MACBETH
 *                 (baixo)
 *   Dia tão feio e tão belo eu nunca vi.
 *                     (Trovão. Entram as Bruxas.)
 */
function centeredSpeech(speech: Speech, speaker: string, cuts: 'omit' | 'strike', width: number, changes: ElementChanges | null): Block {
  const struck = cuts === 'strike' && isFullyCut(speech) ? { struck: true } : {};
  const style = { ...struck, ...(changes?.head ? { revised: true } : {}) };
  const head = [
    ...wrap([{ text: speaker, bold: true, ...style }], width, 'center'),
    ...(speech.parenthetical ? wrap([{ text: `(${speech.parenthetical})`, italic: true, ...style }], width, 'center') : []),
  ];
  let body = wrap(textSpans(speech, cuts, false, changes?.text), width);
  // Fala sem texto: só o nome, sem uma linha em branco embaixo.
  if (body.every((line) => line.spans.length === 0)) body = [];
  return { lines: [...head, ...body], speaker, head: head.length, centered: true };
}

/** No Centralizado, a rubrica começa a um terço da linha. */
function indentedLines(spans: Span[], width: number): Line[] {
  const indent = Math.floor(width / 3);
  return wrap(spans, width - indent).map((line) => ({ ...line, indent }));
}

function blocksOf(play: Play, width: number, cuts: 'omit' | 'strike'): Block[] {
  const centered = playFormat(play) === 'centered';
  const language = playLanguage(play);
  const upper = (text: string) => text.toLocaleUpperCase(language);
  const names = new Map(play.characters.map((c) => [c.id, c.name]));
  const blocks: Block[] = [];

  const revised = (changed: boolean) => (changed ? { revised: true } : {});

  play.acts.forEach((act, a) => {
    if (act.title) {
      blocks.push({
        lines: wrap([{ text: upper(act.title), bold: true, ...revised(headingChanged(play, act)) }], width, 'center'),
        pageBreak: a > 0,
        keepWithNext: true,
      });
    } else if (a > 0) {
      blocks.push({ lines: [], pageBreak: true });
    }

    for (const scene of act.scenes) {
      const title = [scene.title, scene.place].filter(Boolean).join(' – ');
      if (title) {
        blocks.push({ lines: wrap([{ text: title, bold: true, ...revised(headingChanged(play, scene)) }], width, 'center'), keepWithNext: true });
      }

      for (const element of scene.elements) {
        if (cuts === 'omit' && isFullyCut(element)) continue;
        const changes = elementChanges(play, element);
        if (element.type === 'direction') {
          // Rubrica nova sem texto ainda marca a linha dos parênteses.
          const paren = { italic: true, ...revised(!!changes?.added) };
          const spans = [{ text: '(', ...paren }, ...textSpans(element, cuts, true, changes?.text), { text: ')', ...paren }];
          blocks.push({ lines: centered ? indentedLines(spans, width) : wrap(spans, width) });
        } else {
          const speaker = upper(names.get(element.characterId) ?? '');
          if (centered) blocks.push(centeredSpeech(element, speaker, cuts, width, changes));
          else blocks.push({ lines: wrap(speechSpans(element, speaker, cuts, changes), width), speaker });
        }
      }
    }
  });

  return blocks;
}

function titlePage(play: Play, options: LayoutOptions): LaidOutPage | null {
  const { title, subtitle, author } = play.titlePage;
  if (!title) return null;
  const width = options.charsPerLine;
  const lines: Line[] = [
    ...wrap([{ text: title.toLocaleUpperCase(playLanguage(play)), bold: true }], width, 'center'),
    ...(subtitle ? [BLANK, ...wrap([{ text: subtitle }], width, 'center')] : []),
    ...(author ? [BLANK, BLANK, ...wrap([{ text: author }], width, 'center')] : []),
  ];
  // Centraliza o bloco na altura da página, um pouco acima do meio.
  const top = Math.max(0, Math.floor((options.linesPerPage - lines.length) / 3));
  const page = [...Array<Line>(top).fill(BLANK), ...lines];

  // As revisões, da primeira à atual, no pé da página.
  const revisions = (options.labels.revisions ?? []).flatMap((label) => wrap([{ text: label }], width));
  if (revisions.length > 0) {
    const gap = Math.max(1, options.linesPerPage - page.length - revisions.length);
    page.push(...Array<Line>(gap).fill(BLANK), ...revisions);
  }
  return { number: null, lines: page };
}

/** A lista de personagens; se não couber numa página, continua na seguinte. */
function castPages(play: Play, options: LayoutOptions): LaidOutPage[] {
  if (play.characters.length === 0) return [];
  const language = playLanguage(play);
  const width = options.charsPerLine;
  const lines: Line[] = [...wrap([{ text: options.labels.cast.toLocaleUpperCase(language), bold: true }], width, 'center'), BLANK];
  for (const character of charactersByAppearance(play)) {
    const name: Span = { text: character.name.toLocaleUpperCase(language), bold: true };
    lines.push(...wrap(character.description ? [name, { text: `, ${character.description}` }] : [name], width));
  }
  const pages: LaidOutPage[] = [];
  for (let i = 0; i < lines.length; i += options.linesPerPage) {
    pages.push({ number: null, lines: lines.slice(i, i + options.linesPerPage) });
  }
  return pages;
}

export function layoutPlay(play: Play, options: LayoutOptions): LaidOutPage[] {
  const { linesPerPage, charsPerLine, labels } = options;
  const pages: LaidOutPage[] = [];
  const cover = titlePage(play, options);
  if (cover) pages.push(cover, ...castPages(play, options));

  let page: Line[] = [];
  let number = 1;
  const header = labels.revisions?.at(-1);
  const newPage = () => {
    if (page.length > 0) {
      pages.push({ number: number++, ...(header ? { header } : {}), lines: page });
      page = [];
    }
  };
  const free = () => linesPerPage - page.length;

  const blocks = blocksOf(play, charsPerLine, options.cuts ?? 'omit');
  blocks.forEach((block, i) => {
    if (block.pageBreak) newPage();
    if (block.lines.length === 0) return;

    const gap = page.length > 0 ? 1 : 0;
    const next = blocks[i + 1];
    // Título precisa levar junto ao menos duas linhas do texto que vem depois.
    const companion = block.keepWithNext && next ? 1 + Math.min((next.head ?? 0) + 2, next.lines.length) : 0;

    if (gap + block.lines.length + companion <= free()) {
      if (gap) page.push(BLANK);
      page.push(...block.lines);
      return;
    }

    // Não cabe inteiro. Se der para pôr ao menos duas linhas do texto e ainda
    // reservar a do "(continua)", divide; senão, o bloco vai todo para a página seguinte.
    let lines = block.lines;
    const room = free() - gap - (block.speaker ? 1 : 0);
    const align = block.centered ? 'center' : 'left';
    if (!block.keepWithNext && room >= (block.head ?? 0) + 2 && lines.length - room >= 1) {
      if (gap) page.push(BLANK);
      page.push(...lines.slice(0, room));
      if (block.speaker) page.push({ spans: [{ text: labels.continues, italic: true }], align });
      lines = lines.slice(room);
      newPage();
      if (block.speaker) {
        page.push({ spans: [{ text: `${block.speaker} ${labels.continued}`, bold: true }], align });
      }
    } else {
      newPage();
    }

    // Blocos maiores que uma página inteira continuam pelas páginas seguintes.
    while (lines.length > free()) {
      const take = free();
      page.push(...lines.slice(0, take));
      lines = lines.slice(take);
      newPage();
    }
    page.push(...lines);
  });

  newPage();
  // Peça vazia ainda gera um PDF com uma página.
  if (pages.length === 0) pages.push({ number: 1, ...(header ? { header } : {}), lines: [] });
  return pages;
}
