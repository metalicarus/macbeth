import { REVISION_COLORS, type Act, type Play, type Revision, type RevisionBase, type Scene, type SceneElement, type TextRange } from './model';

/*
 * Revisões coloridas. "Nova revisão" guarda como a peça está naquele momento
 * (o `base` da revisão) e dá à rodada a próxima cor da sequência. O que
 * mudou desde então não é registrado a cada tecla: é calculado comparando o
 * texto atual com o guardado. Assim, desfazer uma mudança tira a marca dela.
 *
 * Só a revisão atual é marcada; as anteriores ficam no histórico. Excluir a
 * atual devolve as marcas à anterior, que guardou o próprio começo.
 */

export function currentRevision(play: Play): Revision | null {
  return play.revisions?.at(-1) ?? null;
}

/** Como a peça estava no começo da revisão atual; sem revisão, `undefined`. */
export function revisionBase(play: Play): RevisionBase | undefined {
  return currentRevision(play)?.base;
}

/** A cor da próxima revisão: segue a sequência e recomeça depois da última. */
export function nextRevisionColor(play: Play): Revision['color'] {
  return REVISION_COLORS[(play.revisions?.length ?? 0) % REVISION_COLORS.length]!;
}

function snapshot(play: Play): RevisionBase {
  const base: RevisionBase = {};
  for (const act of play.acts) {
    base[act.id] = { title: act.title };
    for (const scene of act.scenes) {
      base[scene.id] = { title: scene.title, ...(scene.place ? { place: scene.place } : {}) };
      for (const element of scene.elements) {
        base[element.id] =
          element.type === 'speech'
            ? { text: element.text, characterId: element.characterId, ...(element.parenthetical ? { parenthetical: element.parenthetical } : {}) }
            : { text: element.text };
      }
    }
  }
  return base;
}

/** Começa uma rodada de revisão no dia `date` (AAAA-MM-DD). */
export function startRevision(play: Play, date: string): Play {
  const revision: Revision = { color: nextRevisionColor(play), date, base: snapshot(play) };
  return { ...play, revisions: [...(play.revisions ?? []), revision] };
}

/**
 * Exclui a revisão atual. O texto fica como está; a anterior volta a ser a
 * atual, e o que mudou na excluída passa a contar como mudança dela.
 */
export function deleteRevision(play: Play): Play {
  const revisions = play.revisions ?? [];
  if (revisions.length === 0) return play;
  if (revisions.length > 1) return { ...play, revisions: revisions.slice(0, -1) };
  const { revisions: _, ...rest } = play;
  return rest;
}

/*
 * Comparação palavra a palavra. Quebras de verso contam como palavras, para
 * que juntar ou separar versos também apareça. Uma palavra apagada marca a
 * vizinha, para a linha onde ela estava ganhar o asterisco.
 */
const TOKEN = /\n|[^\s]+/g;

interface Token {
  text: string;
  from: number;
  to: number;
}

function tokens(text: string): Token[] {
  return [...text.matchAll(TOKEN)].map((m) => ({ text: m[0], from: m.index, to: m.index + m[0].length }));
}

/** Trechos do texto `after` que mudaram em relação a `before`, em ordem e sem sobreposição. */
export function changedRanges(before: string, after: string): TextRange[] {
  if (before === after) return [];
  const a = tokens(before);
  const b = tokens(after);

  // O comum no começo e no fim fica de fora: quase toda edição é local.
  let start = 0;
  while (start < a.length && start < b.length && a[start]!.text === b[start]!.text) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1]!.text === b[endB - 1]!.text) {
    endA--;
    endB--;
  }

  // Maior subsequência comum do miolo; o que sobra de `b` é novo ou alterado.
  const n = endA - start;
  const m = endB - start;
  const lcs = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i]![j] = a[start + i]!.text === b[start + j]!.text ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
    }
  }

  const marked = new Set<number>();
  // Algo apagado (ou uma quebra de verso, que não aparece) marca a palavra vizinha.
  const markNear = (j: number) => {
    let k = start + j;
    while (k < b.length && b[k]!.text === '\n') k++;
    if (k >= b.length) {
      k = start + j - 1;
      while (k >= 0 && b[k]!.text === '\n') k--;
    }
    if (k >= 0 && k < b.length) marked.add(k);
  };
  // Cada trecho sem correspondência marca as palavras novas que tem; se só
  // apagou (ou só mexeu em quebras de verso), marca a palavra vizinha.
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[start + i]!.text === b[start + j]!.text) {
      i++;
      j++;
      continue;
    }
    const hunkStart = j;
    let inserted = false;
    while ((i < n || j < m) && !(i < n && j < m && a[start + i]!.text === b[start + j]!.text)) {
      if (j < m && (i >= n || lcs[i]![j + 1]! >= lcs[i + 1]![j]!)) {
        if (b[start + j]!.text !== '\n') {
          marked.add(start + j);
          inserted = true;
        }
        j++;
      } else {
        i++;
      }
    }
    if (!inserted) markNear(hunkStart);
  }

  const ranges: TextRange[] = [];
  for (const k of [...marked].sort((x, y) => x - y)) {
    const { from, to } = b[k]!;
    const last = ranges.at(-1);
    // Palavras vizinhas alteradas formam um trecho só, com o espaço entre elas.
    if (last && k > 0 && marked.has(k - 1) && after.slice(last.to, from).trim() === '') last.to = to;
    else ranges.push({ from, to });
  }
  return ranges;
}

/** O que mudou numa fala ou rubrica na revisão atual; `null` se nada mudou (ou não há revisão). */
export interface ElementChanges {
  /** Elemento novo: tudo nele é da revisão. */
  added: boolean;
  /** Mudou o personagem ou o parentético da fala. */
  head: boolean;
  /** Trechos alterados do texto. */
  text: TextRange[];
}

export function elementChanges(play: Play, element: SceneElement): ElementChanges | null {
  const base = revisionBase(play);
  if (!base) return null;
  const before = base[element.id];
  if (!before) return { added: true, head: true, text: element.text ? [{ from: 0, to: element.text.length }] : [] };

  const head =
    element.type === 'speech' &&
    (before.characterId !== element.characterId || (before.parenthetical ?? '') !== (element.parenthetical ?? ''));
  const text = changedRanges(before.text ?? '', element.text);
  return head || text.length > 0 ? { added: false, head, text } : null;
}

/** O título (ou o lugar) do ato ou da cena mudou na revisão atual, ou ele é novo. */
export function headingChanged(play: Play, heading: Act | Scene): boolean {
  const base = revisionBase(play);
  if (!base) return false;
  const before = base[heading.id];
  if (!before) return true;
  return before.title !== heading.title || (before.place ?? '') !== (('place' in heading && heading.place) || '');
}
